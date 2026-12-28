const express = require('express');
const fs = require('fs');
const path = require('path');
const db = require('../config/database');
const { isAuthenticated, authorizeRoles } = require('../middleware/auth');
const logAudit = require('../utils/audit');
const { notifyUser } = require('../utils/notifications');
const { uploadDirectory } = require('../utils/returnUploads');

const router = express.Router();

function departmentScope(user) {
  return user.role === 'admin'
    ? { sql: '', params: [] }
    : { sql: ' AND requests.department_id = ?', params: [user.departmentId] };
}

function recordAudit(req, action, requestId, details, res, notice) {
  logAudit(req, action, 'request', requestId, details, (err) => {
    if (err) {
      console.error('Unable to record return review action:', err);
      return res.status(500).send('The return review was saved, but its audit record could not be saved.');
    }
    res.redirect(`/admin/returns?notice=${notice}`);
  });
}

async function reviewSubmission(req, res, action) {
  const submissionId = Number(req.params.id);
  const reason = req.body && typeof req.body.reason === 'string' ? req.body.reason.trim() : '';
  if (!Number.isSafeInteger(submissionId) || submissionId < 1) {
    return res.status(400).send('Select a valid return submission.');
  }
  if ((action === 'reupload' || action === 'flag') && (!reason || reason.length > 500)) {
    return res.status(400).send('Enter a review reason of no more than 500 characters.');
  }

  const scope = departmentScope(req.session.user);
  let review;
  try {
    await db.transaction(async (connection) => {
      const [rows] = await connection.query(
        `SELECT submissions.id, submissions.request_id, submissions.return_condition,
          requests.user_id, requests.equipment_id, requests.department_id,
          requests.quantity,
          equipment.name AS equipment_name, equipment.available_qty,
          equipment.total_quantity
         FROM return_submissions submissions
         JOIN borrow_requests requests ON requests.id = submissions.request_id
         JOIN equipment ON equipment.id = requests.equipment_id
         WHERE submissions.id = ? AND submissions.status = 'pending'
           AND LOWER(requests.status) = 'pending_return_review'${scope.sql}
         FOR UPDATE`,
        [submissionId, ...scope.params]
      );
      const submission = rows[0];
      if (!submission) throw new Error('REVIEW_NOT_PENDING');
      review = {
        requestId: submission.request_id,
        borrowerId: submission.user_id,
        equipmentName: submission.equipment_name,
        condition: submission.return_condition
      };

      if (action === 'approve') {
        const availableQuantity = Number(submission.available_qty) + Number(submission.quantity);
        if (availableQuantity > Number(submission.total_quantity)) {
          throw new Error('EQUIPMENT_STOCK_MISMATCH');
        }
        await connection.query(
          `UPDATE equipment SET available_qty = ?, status = 'Available', \`condition\` = ?
           WHERE id = ?`,
          [availableQuantity, submission.return_condition, submission.equipment_id]
        );
        await connection.query(
          `UPDATE borrow_requests
           SET status = 'returned', post_condition = ?, decision_note = NULL,
             returned_at = CURRENT_TIMESTAMP
           WHERE id = ?`,
          [submission.return_condition, submission.request_id]
        );
        await connection.query(
          `UPDATE return_submissions
           SET status = 'approved', review_note = NULL, reviewed_by = ?,
             reviewed_at = CURRENT_TIMESTAMP
           WHERE id = ?`,
          [req.session.user.id, submissionId]
        );
      } else if (action === 'reupload') {
        await connection.query(
          `UPDATE return_submissions
           SET status = 'reupload_required', review_note = ?, reviewed_by = ?,
             reviewed_at = CURRENT_TIMESTAMP
           WHERE id = ?`,
          [reason, req.session.user.id, submissionId]
        );
        await connection.query(
          `UPDATE borrow_requests SET status = 'borrowed', decision_note = ? WHERE id = ?`,
          [reason, submission.request_id]
        );
      } else {
        await connection.query(
          `UPDATE equipment
           SET status = 'Maintenance',
             \`condition\` = CASE WHEN ? = 'Missing Accessory' THEN 'Missing Accessory' ELSE 'Damaged' END
           WHERE id = ?`,
          [submission.return_condition, submission.equipment_id]
        );
        await connection.query(
          `UPDATE borrow_requests
           SET status = 'return_flagged', post_condition = ?, decision_note = ?,
             returned_at = CURRENT_TIMESTAMP
           WHERE id = ?`,
          [submission.return_condition, reason, submission.request_id]
        );
        await connection.query(
          `UPDATE return_submissions
           SET status = 'flagged', review_note = ?, reviewed_by = ?,
             reviewed_at = CURRENT_TIMESTAMP
           WHERE id = ?`,
          [reason, req.session.user.id, submissionId]
        );
      }
    });
  } catch (err) {
    if (err.message === 'REVIEW_NOT_PENDING') {
      return res.status(409).send('This return is no longer waiting for review in your department.');
    }
    if (err.message === 'EQUIPMENT_STOCK_MISMATCH') {
      return res.status(409).send('The recorded available quantity is inconsistent. No return changes were saved.');
    }
    console.error('Unable to process return review:', err);
    return res.status(500).send('Unable to process the return review.');
  }

  const noticeByAction = { approve: 'approved', reupload: 'reupload-required', flag: 'flagged' };
  const auditByAction = {
    approve: 'return.approved',
    reupload: 'return.reupload_requested',
    flag: 'return.flagged'
  };
  const messageByAction = {
    approve: `Your return for ${review.equipmentName} was approved.`,
    reupload: `Your return photo for ${review.equipmentName} needs to be re-uploaded: ${reason}`,
    flag: `Your return for ${review.equipmentName} was flagged: ${reason}`
  };

  try {
    await notifyUser(
      review.borrowerId,
      `return_${noticeByAction[action].replace('-', '_')}`,
      messageByAction[action],
      review.requestId
    );
  } catch (err) {
    console.error('Unable to notify borrower about return review:', err);
    return res.status(500).send('The return review was saved, but its notification could not be saved.');
  }

  recordAudit(req, auditByAction[action], review.requestId, {
    condition: review.condition,
    reason: reason || null,
    submissionId
  }, res, noticeByAction[action]);
}

router.use(isAuthenticated, authorizeRoles('admin', 'department_admin', 'custodian'));

router.get('/', async (req, res) => {
  const scope = departmentScope(req.session.user);
  try {
    const [submissions] = await db.query(
      `SELECT submissions.id, submissions.request_id, submissions.return_condition,
        submissions.remarks,
        DATE_FORMAT(submissions.submitted_at, '%b %e, %Y %h:%i %p') AS submitted_at_display,
        requests.quantity, users.full_name AS borrower_name, users.role AS borrower_role,
        equipment.name AS equipment_name, departments.code AS department_code
       FROM return_submissions submissions
       JOIN borrow_requests requests ON requests.id = submissions.request_id
       JOIN users ON users.id = requests.user_id
       JOIN equipment ON equipment.id = requests.equipment_id
       JOIN departments ON departments.id = requests.department_id
       WHERE submissions.status = 'pending'
         AND LOWER(requests.status) = 'pending_return_review'${scope.sql}
       ORDER BY submissions.submitted_at, submissions.id`,
      scope.params
    );
    const notices = {
      approved: 'Return approved and the equipment is available again.',
      'reupload-required': 'A re-upload was requested; the borrower was notified.',
      flagged: 'Return flagged and the equipment was moved to maintenance.'
    };
    res.render('return-review', {
      user: req.session.user,
      submissions,
      notice: notices[req.query.notice] || null
    });
  } catch (err) {
    console.error('Unable to load quick return reviews:', err);
    res.status(500).send('Unable to load return reviews. Confirm migration 007 has been applied.');
  }
});

router.get('/photo/:id', async (req, res) => {
  const submissionId = Number(req.params.id);
  if (!Number.isSafeInteger(submissionId) || submissionId < 1) {
    return res.status(400).send('Select a valid return photo.');
  }

  const scope = departmentScope(req.session.user);
  try {
    const [rows] = await db.query(
      `SELECT submissions.photo_path
       FROM return_submissions submissions
       JOIN borrow_requests requests ON requests.id = submissions.request_id
       WHERE submissions.id = ?${scope.sql}`,
      [submissionId, ...scope.params]
    );
    if (!rows.length) return res.status(404).send('Return photo not found.');

    const storedPath = String(rows[0].photo_path).replace(/\\/g, '/');
    const extension = path.extname(storedPath).toLowerCase();
    if (!storedPath.startsWith('uploads/returns/') ||
        !['.jpg', '.jpeg', '.png', '.webp'].includes(extension)) {
      console.error('Return evidence path is outside the private return upload directory.');
      return res.status(404).send('Return photo not found.');
    }
    const filePath = path.join(uploadDirectory, path.basename(storedPath));
    try {
      await fs.promises.access(filePath, fs.constants.R_OK);
    } catch (err) {
      console.error('Return evidence file is missing or unreadable:', err);
      return res.status(404).send('Return photo is unavailable.');
    }
    res.type(extension);
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Content-Disposition', 'inline');
    res.sendFile(filePath, (err) => {
      if (err) {
        console.error('Unable to serve return evidence:', err);
        if (!res.headersSent) res.status(500).send('Unable to display return photo.');
      }
    });
  } catch (err) {
    console.error('Unable to load return evidence:', err);
    res.status(500).send('Unable to load return photo.');
  }
});

router.post('/:id/approve', async (req, res) => reviewSubmission(req, res, 'approve'));
router.post('/:id/reupload', async (req, res) => reviewSubmission(req, res, 'reupload'));
router.post('/:id/flag', async (req, res) => reviewSubmission(req, res, 'flag'));

module.exports = router;
