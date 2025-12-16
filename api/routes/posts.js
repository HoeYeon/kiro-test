const express = require('express');
const { db } = require('../database/db');
const { 
  sendError, 
  sendValidationError, 
  sendDatabaseError, 
  sendNotFoundError, 
  sendInvalidIdError,
  sendTransactionError 
} = require('../utils/errorHandler');
const { 
  validateId, 
  validatePostInput, 
  validateCommentInput, 
  validateQueryParams,
  validateContentType 
} = require('../utils/validation');
const { parsePaginationParams, createPaginatedResponse } = require('../utils/pagination');
const router = express.Router();

// GET /api/posts - 게시글 목록 조회 (페이지네이션 지원)
router.get('/', (req, res) => {
  // 페이지네이션 파라미터 파싱 및 유효성 검증
  const pagination = parsePaginationParams(req.query);
  
  if (!pagination.isValid) {
    return sendValidationError(res, pagination.errors);
  }
  
  const { page, limit, offset } = pagination;
  
  // 전체 개수 조회
  const countQuery = 'SELECT COUNT(*) as count FROM posts';
  
  db.get(countQuery, [], (err, countResult) => {
    if (err) {
      return sendDatabaseError(res, err, '게시글 개수 조회 중 오류가 발생했습니다.');
    }
    
    const totalCount = countResult.count;
    
    // 페이지네이션된 게시글 목록 조회
    const query = `
      SELECT id, title, author, created_at, updated_at 
      FROM posts 
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `;
    
    db.all(query, [limit, offset], (err, rows) => {
      if (err) {
        return sendDatabaseError(res, err, '게시글 목록을 불러오는 중 오류가 발생했습니다.');
      }
      
      // 페이지네이션 응답 생성
      const response = createPaginatedResponse(rows, totalCount, page, limit);
      res.json(response);
    });
  });
});

// POST /api/posts - 새 게시글 생성
router.post('/', (req, res) => {
  // Content-Type 검증
  if (!validateContentType(req)) {
    return sendError(res, 400, 'INVALID_REQUEST_FORMAT', 'Content-Type은 application/json이어야 합니다.');
  }
  
  // 입력 유효성 검사
  const validation = validatePostInput(req.body);
  if (!validation.isValid) {
    return sendValidationError(res, validation.errors);
  }
  
  const { title, content, author } = validation.sanitized;
  const query = `
    INSERT INTO posts (title, content, author) 
    VALUES (?, ?, ?)
  `;
  
  // 쿼리 파라미터 검증
  const params = [title, content, author];
  if (!validateQueryParams(params)) {
    return sendError(res, 400, 'INVALID_REQUEST_FORMAT', '쿼리 파라미터가 유효하지 않습니다.');
  }
  
  db.run(query, params, function(err) {
    if (err) {
      return sendDatabaseError(res, err, '게시글 생성 중 오류가 발생했습니다.');
    }
    
    // 생성된 게시글 정보 반환
    const selectQuery = `
      SELECT id, title, content, author, created_at, updated_at 
      FROM posts 
      WHERE id = ?
    `;
    
    db.get(selectQuery, [this.lastID], (err, row) => {
      if (err) {
        return sendDatabaseError(res, err, '게시글은 생성되었지만 조회 중 오류가 발생했습니다.');
      }
      
      res.status(201).json(row);
    });
  });
});

// GET /api/posts/:id - 특정 게시글 상세 조회
router.get('/:id', (req, res) => {
  const postId = validateId(req.params.id);
  
  if (!postId) {
    return sendInvalidIdError(res, '게시글');
  }
  
  const query = `
    SELECT id, title, content, author, created_at, updated_at 
    FROM posts 
    WHERE id = ?
  `;
  
  // 쿼리 파라미터 검증
  if (!validateQueryParams([postId])) {
    return sendError(res, 400, 'INVALID_REQUEST_FORMAT', '쿼리 파라미터가 유효하지 않습니다.');
  }
  
  db.get(query, [postId], (err, row) => {
    if (err) {
      return sendDatabaseError(res, err, '게시글 조회 중 오류가 발생했습니다.');
    }
    
    if (!row) {
      return sendNotFoundError(res, 'post');
    }
    
    res.json(row);
  });
});

// PUT /api/posts/:id - 게시글 수정
router.put('/:id', (req, res) => {
  const postId = validateId(req.params.id);
  
  if (!postId) {
    return sendInvalidIdError(res, '게시글');
  }
  
  // Content-Type 검증
  if (!validateContentType(req)) {
    return sendError(res, 400, 'INVALID_REQUEST_FORMAT', 'Content-Type은 application/json이어야 합니다.');
  }
  
  // 입력 유효성 검사
  const validation = validatePostInput(req.body);
  if (!validation.isValid) {
    return sendValidationError(res, validation.errors);
  }
  
  const { title, content, author } = validation.sanitized;
  
  // 게시글 존재 여부 확인
  const checkQuery = 'SELECT id FROM posts WHERE id = ?';
  db.get(checkQuery, [postId], (err, row) => {
    if (err) {
      return sendDatabaseError(res, err, '게시글 확인 중 오류가 발생했습니다.');
    }
    
    if (!row) {
      return sendNotFoundError(res, 'post');
    }
    
    // 게시글 수정
    const updateQuery = `
      UPDATE posts 
      SET title = ?, content = ?, author = ?, updated_at = datetime('now', '+9 hours')
      WHERE id = ?
    `;
    
    const params = [title, content, author, postId];
    if (!validateQueryParams(params)) {
      return sendError(res, 400, 'INVALID_REQUEST_FORMAT', '쿼리 파라미터가 유효하지 않습니다.');
    }
    
    db.run(updateQuery, params, function(err) {
      if (err) {
        return sendDatabaseError(res, err, '게시글 수정 중 오류가 발생했습니다.');
      }
      
      // 수정된 게시글 정보 반환
      const selectQuery = `
        SELECT id, title, content, author, created_at, updated_at 
        FROM posts 
        WHERE id = ?
      `;
      
      db.get(selectQuery, [postId], (err, updatedRow) => {
        if (err) {
          return sendDatabaseError(res, err, '게시글은 수정되었지만 조회 중 오류가 발생했습니다.');
        }
        
        res.json(updatedRow);
      });
    });
  });
});

// DELETE /api/posts/:id - 게시글 삭제 (트랜잭션 사용)
router.delete('/:id', (req, res) => {
  const postId = validateId(req.params.id);
  
  if (!postId) {
    return sendInvalidIdError(res, '게시글');
  }
  
  // 트랜잭션 시작
  db.serialize(() => {
    db.run('BEGIN TRANSACTION', (err) => {
      if (err) {
        return sendTransactionError(res, '트랜잭션 시작');
      }
      
      // 게시글 존재 여부 확인
      const checkQuery = 'SELECT id FROM posts WHERE id = ?';
      db.get(checkQuery, [postId], (err, row) => {
        if (err) {
          // 트랜잭션 롤백
          db.run('ROLLBACK', () => {
            sendDatabaseError(res, err, '게시글 확인 중 오류가 발생했습니다.');
          });
          return;
        }
        
        if (!row) {
          // 트랜잭션 롤백
          db.run('ROLLBACK', () => {
            sendNotFoundError(res, 'post');
          });
          return;
        }
        
        // 관련 댓글 수 확인 (로깅용)
        const countCommentsQuery = 'SELECT COUNT(*) as count FROM comments WHERE post_id = ?';
        db.get(countCommentsQuery, [postId], (err, countResult) => {
          if (err) {
            // 트랜잭션 롤백
            db.run('ROLLBACK', () => {
              sendDatabaseError(res, err, '댓글 확인 중 오류가 발생했습니다.');
            });
            return;
          }
          
          const commentCount = countResult.count;
          console.log(`게시글 ID ${postId} 삭제 시작 - 연관된 댓글 ${commentCount}개도 함께 삭제됩니다.`);
          
          // 게시글 삭제 (CASCADE DELETE로 관련 댓글도 자동 삭제됨)
          const deleteQuery = 'DELETE FROM posts WHERE id = ?';
          
          db.run(deleteQuery, [postId], function(err) {
            if (err) {
              // 트랜잭션 롤백
              db.run('ROLLBACK', () => {
                sendDatabaseError(res, err, '게시글 삭제 중 오류가 발생했습니다.');
              });
              return;
            }
            
            // 삭제 확인 (실제로 삭제되었는지 검증)
            const verifyQuery = 'SELECT COUNT(*) as count FROM posts WHERE id = ?';
            db.get(verifyQuery, [postId], (err, verifyResult) => {
              if (err) {
                // 트랜잭션 롤백
                db.run('ROLLBACK', () => {
                  sendDatabaseError(res, err, '삭제 확인 중 오류가 발생했습니다.');
                });
                return;
              }
              
              if (verifyResult.count > 0) {
                console.error('게시글이 삭제되지 않았습니다.');
                // 트랜잭션 롤백
                db.run('ROLLBACK', () => {
                  sendError(res, 500, 'DELETE_VERIFICATION_FAILED', '게시글 삭제가 완료되지 않았습니다.');
                });
                return;
              }
              
              // 연관된 댓글도 삭제되었는지 확인
              const verifyCommentsQuery = 'SELECT COUNT(*) as count FROM comments WHERE post_id = ?';
              db.get(verifyCommentsQuery, [postId], (err, commentsVerifyResult) => {
                if (err) {
                  // 트랜잭션 롤백
                  db.run('ROLLBACK', () => {
                    sendDatabaseError(res, err, '댓글 삭제 확인 중 오류가 발생했습니다.');
                  });
                  return;
                }
                
                if (commentsVerifyResult.count > 0) {
                  console.error('연관된 댓글이 삭제되지 않았습니다.');
                  // 트랜잭션 롤백
                  db.run('ROLLBACK', () => {
                    sendError(res, 500, 'CASCADE_DELETE_FAILED', '연관된 댓글 삭제가 완료되지 않았습니다.');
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
                  
                  console.log(`게시글 ID ${postId}와 연관된 댓글 ${commentCount}개가 성공적으로 삭제되었습니다.`);
                  res.status(204).send(); // 204 No Content - 삭제 성공
                });
              });
            });
          });
        });
      });
    });
  });
});

// GET /api/posts/:id/comments - 특정 게시글의 댓글 목록 조회
router.get('/:id/comments', (req, res) => {
  const postId = validateId(req.params.id);
  
  if (!postId) {
    return sendInvalidIdError(res, '게시글');
  }
  
  // 게시글 존재 여부 확인
  const checkPostQuery = 'SELECT id FROM posts WHERE id = ?';
  db.get(checkPostQuery, [postId], (err, post) => {
    if (err) {
      return sendDatabaseError(res, err, '게시글 확인 중 오류가 발생했습니다.');
    }
    
    if (!post) {
      return sendNotFoundError(res, 'post');
    }
    
    // 댓글 목록 조회 (작성일시 순으로 정렬)
    const query = `
      SELECT id, post_id, content, author, created_at 
      FROM comments 
      WHERE post_id = ? 
      ORDER BY created_at ASC
    `;
    
    if (!validateQueryParams([postId])) {
      return sendError(res, 400, 'INVALID_REQUEST_FORMAT', '쿼리 파라미터가 유효하지 않습니다.');
    }
    
    db.all(query, [postId], (err, rows) => {
      if (err) {
        return sendDatabaseError(res, err, '댓글 목록을 불러오는 중 오류가 발생했습니다.');
      }
      
      res.json(rows);
    });
  });
});

// POST /api/posts/:id/comments - 새 댓글 생성
router.post('/:id/comments', (req, res) => {
  const postId = validateId(req.params.id);
  
  if (!postId) {
    return sendInvalidIdError(res, '게시글');
  }
  
  // Content-Type 검증
  if (!validateContentType(req)) {
    return sendError(res, 400, 'INVALID_REQUEST_FORMAT', 'Content-Type은 application/json이어야 합니다.');
  }
  
  // 입력 유효성 검사
  const validation = validateCommentInput(req.body);
  if (!validation.isValid) {
    return sendValidationError(res, validation.errors);
  }
  
  const { content, author } = validation.sanitized;
  
  // 게시글 존재 여부 확인
  const checkPostQuery = 'SELECT id FROM posts WHERE id = ?';
  db.get(checkPostQuery, [postId], (err, post) => {
    if (err) {
      return sendDatabaseError(res, err, '게시글 확인 중 오류가 발생했습니다.');
    }
    
    if (!post) {
      return sendNotFoundError(res, 'post');
    }
    
    // 댓글 생성
    const insertQuery = `
      INSERT INTO comments (post_id, content, author) 
      VALUES (?, ?, ?)
    `;
    
    const params = [postId, content, author];
    if (!validateQueryParams(params)) {
      return sendError(res, 400, 'INVALID_REQUEST_FORMAT', '쿼리 파라미터가 유효하지 않습니다.');
    }
    
    db.run(insertQuery, params, function(err) {
      if (err) {
        return sendDatabaseError(res, err, '댓글 생성 중 오류가 발생했습니다.');
      }
      
      // 생성된 댓글 정보 반환
      const selectQuery = `
        SELECT id, post_id, content, author, created_at 
        FROM comments 
        WHERE id = ?
      `;
      
      db.get(selectQuery, [this.lastID], (err, row) => {
        if (err) {
          return sendDatabaseError(res, err, '댓글은 생성되었지만 조회 중 오류가 발생했습니다.');
        }
        
        res.status(201).json(row);
      });
    });
  });
});

module.exports = router;