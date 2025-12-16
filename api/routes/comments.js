const express = require('express');
const { db } = require('../database/db');
const { 
  sendError, 
  sendDatabaseError, 
  sendNotFoundError, 
  sendInvalidIdError,
  sendTransactionError 
} = require('../utils/errorHandler');
const { validateId, validateQueryParams } = require('../utils/validation');
const router = express.Router();

// DELETE /api/comments/:id - 댓글 삭제 (트랜잭션 사용)
router.delete('/:id', (req, res) => {
  const commentId = validateId(req.params.id);
  
  if (!commentId) {
    return sendInvalidIdError(res, '댓글');
  }
  
  // 트랜잭션 시작
  db.serialize(() => {
    db.run('BEGIN TRANSACTION', (err) => {
      if (err) {
        return sendTransactionError(res, '트랜잭션 시작');
      }
      
      // 댓글 존재 여부 확인
      const checkQuery = 'SELECT id, post_id FROM comments WHERE id = ?';
      
      if (!validateQueryParams([commentId])) {
        db.run('ROLLBACK', () => {
          sendError(res, 400, 'INVALID_REQUEST_FORMAT', '쿼리 파라미터가 유효하지 않습니다.');
        });
        return;
      }
      
      db.get(checkQuery, [commentId], (err, row) => {
        if (err) {
          // 트랜잭션 롤백
          db.run('ROLLBACK', () => {
            sendDatabaseError(res, err, '댓글 확인 중 오류가 발생했습니다.');
          });
          return;
        }
        
        if (!row) {
          // 트랜잭션 롤백
          db.run('ROLLBACK', () => {
            sendNotFoundError(res, 'comment');
          });
          return;
        }
        
        const postId = row.post_id;
        console.log(`댓글 ID ${commentId} (게시글 ID ${postId}) 삭제 시작`);
        
        // 댓글 삭제
        const deleteQuery = 'DELETE FROM comments WHERE id = ?';
        
        db.run(deleteQuery, [commentId], function(err) {
          if (err) {
            // 트랜잭션 롤백
            db.run('ROLLBACK', () => {
              sendDatabaseError(res, err, '댓글 삭제 중 오류가 발생했습니다.');
            });
            return;
          }
          
          // 삭제 확인 (실제로 삭제되었는지 검증)
          const verifyQuery = 'SELECT COUNT(*) as count FROM comments WHERE id = ?';
          db.get(verifyQuery, [commentId], (err, verifyResult) => {
            if (err) {
              // 트랜잭션 롤백
              db.run('ROLLBACK', () => {
                sendDatabaseError(res, err, '댓글 삭제 확인 중 오류가 발생했습니다.');
              });
              return;
            }
            
            if (verifyResult.count > 0) {
              console.error('댓글이 삭제되지 않았습니다.');
              // 트랜잭션 롤백
              db.run('ROLLBACK', () => {
                sendError(res, 500, 'DELETE_VERIFICATION_FAILED', '댓글 삭제가 완료되지 않았습니다.');
              });
              return;
            }
            
            // 트랜잭션 커밋
            db.run('COMMIT', (err) => {
              if (err) {
                // 롤백 시도
                db.run('ROLLBACK', () => {
                  sendError(res, 500, 'TRANSACTION_COMMIT_ERROR', '트랜잭션 커밋 중 오류가 발생했습니다.');
                });
                return;
              }
              
              console.log(`댓글 ID ${commentId}가 성공적으로 삭제되었습니다.`);
              res.status(204).send(); // 204 No Content - 삭제 성공
            });
          });
        });
      });
    });
  });
});

module.exports = router;