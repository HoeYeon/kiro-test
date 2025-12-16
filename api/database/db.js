const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// 데이터베이스 파일 경로
const DB_PATH = path.join(__dirname, 'board.db');

// 데이터베이스 디렉토리 확인 및 생성
const ensureDbDirectory = () => {
  const dbDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
    console.log('데이터베이스 디렉토리가 생성되었습니다:', dbDir);
  }
};

// 데이터베이스 디렉토리 확인
ensureDbDirectory();

// 데이터베이스 연결 생성 (보안 설정 포함)
const db = new sqlite3.Database(DB_PATH, sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE, (err) => {
  if (err) {
    console.error('데이터베이스 연결 실패:', err.message);
    throw new Error(`데이터베이스 연결 실패: ${err.message}`);
  } else {
    console.log('SQLite 데이터베이스에 연결되었습니다.');
    
    // 데이터베이스 보안 및 성능 설정
    const pragmaSettings = [
      'PRAGMA foreign_keys = ON',           // 외래 키 제약 조건 활성화
      'PRAGMA journal_mode = WAL',          // WAL 모드로 성능 향상
      'PRAGMA synchronous = NORMAL',        // 동기화 모드 설정
      'PRAGMA cache_size = 10000',          // 캐시 크기 설정
      'PRAGMA temp_store = MEMORY',         // 임시 저장소를 메모리로 설정
      'PRAGMA mmap_size = 268435456'        // 메모리 맵 크기 설정 (256MB)
    ];
    
    let settingsApplied = 0;
    const totalSettings = pragmaSettings.length;
    
    pragmaSettings.forEach((pragma, index) => {
      db.run(pragma, (err) => {
        settingsApplied++;
        
        if (err) {
          console.error(`PRAGMA 설정 실패 (${pragma}):`, err.message);
        } else if (index === 0) {
          console.log('외래 키 제약 조건이 활성화되었습니다.');
        }
        
        // 모든 설정이 완료되면 로그 출력
        if (settingsApplied === totalSettings) {
          console.log('데이터베이스 최적화 설정이 완료되었습니다.');
        }
      });
    });
  }
});

// 데이터베이스 연결 오류 처리
db.on('error', (err) => {
  console.error('데이터베이스 오류:', err.message);
});

// 프로세스 종료 시 데이터베이스 연결 정리
process.on('SIGINT', () => {
  console.log('서버 종료 중... 데이터베이스 연결을 정리합니다.');
  db.close((err) => {
    if (err) {
      console.error('데이터베이스 연결 종료 실패:', err.message);
    } else {
      console.log('데이터베이스 연결이 정상적으로 종료되었습니다.');
    }
    process.exit(0);
  });
});

// 데이터베이스 연결 상태 확인 함수
const checkDatabaseConnection = () => {
  return new Promise((resolve, reject) => {
    db.get('SELECT 1', (err) => {
      if (err) {
        reject(new Error(`데이터베이스 연결 확인 실패: ${err.message}`));
      } else {
        resolve(true);
      }
    });
  });
};

// 테이블 존재 여부 확인 함수
const checkTableExists = (tableName) => {
  return new Promise((resolve, reject) => {
    const query = `SELECT name FROM sqlite_master WHERE type='table' AND name=?`;
    db.get(query, [tableName], (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(!!row);
      }
    });
  });
};

// 데이터베이스 스키마 확인 및 생성 함수 (서버 시작 시 호출)
const ensureSchema = async () => {
  try {
    const postsExists = await checkTableExists('posts');
    const commentsExists = await checkTableExists('comments');

    if (postsExists && commentsExists) {
      console.log('데이터베이스 스키마 확인 완료');
      return;
    }

    console.log('데이터베이스 스키마 초기화 중...');
    await initializeDatabase();
  } catch (error) {
    throw new Error(`스키마 확인 실패: ${error.message}`);
  }
};

// 데이터베이스 초기화 함수 (테이블 생성)
const initializeDatabase = () => {
  return new Promise((resolve, reject) => {
    // Posts 테이블 생성
    const createPostsTable = `
      CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        author TEXT NOT NULL,
        created_at DATETIME DEFAULT (datetime('now', '+9 hours')),
        updated_at DATETIME DEFAULT (datetime('now', '+9 hours'))
      )
    `;

    // Comments 테이블 생성
    const createCommentsTable = `
      CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        post_id INTEGER NOT NULL,
        content TEXT NOT NULL,
        author TEXT NOT NULL,
        created_at DATETIME DEFAULT (datetime('now', '+9 hours')),
        FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE
      )
    `;

    // Posts 테이블 생성
    db.run(createPostsTable, (err) => {
      if (err) {
        console.error('Posts 테이블 생성 실패:', err.message);
        reject(err);
        return;
      }

      // Comments 테이블 생성
      db.run(createCommentsTable, (err) => {
        if (err) {
          console.error('Comments 테이블 생성 실패:', err.message);
          reject(err);
          return;
        }
        console.log('데이터베이스 테이블이 생성되었습니다.');
        resolve();
      });
    });
  });
};

module.exports = {
  db,
  initializeDatabase,
  ensureSchema,
  checkDatabaseConnection,
  checkTableExists
};