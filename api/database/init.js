#!/usr/bin/env node

/**
 * 데이터베이스 초기화 스크립트
 * 개발 중 데이터베이스를 재설정할 때 사용
 */

const fs = require('fs');
const path = require('path');
const { initializeDatabase } = require('./db');

const DB_PATH = path.join(__dirname, 'board.db');

const resetDatabase = async () => {
  try {
    // 기존 데이터베이스 파일 삭제 (존재하는 경우)
    if (fs.existsSync(DB_PATH)) {
      fs.unlinkSync(DB_PATH);
      console.log('기존 데이터베이스 파일을 삭제했습니다.');
    }

    // 데이터베이스 초기화
    await initializeDatabase();
    console.log('데이터베이스가 성공적으로 초기화되었습니다.');
    
    // 프로세스 종료
    process.exit(0);
  } catch (error) {
    console.error('데이터베이스 초기화 실패:', error);
    process.exit(1);
  }
};

// 스크립트가 직접 실행된 경우에만 실행
if (require.main === module) {
  resetDatabase();
}

module.exports = { resetDatabase };