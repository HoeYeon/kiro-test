#!/usr/bin/env node

/**
 * 데이터베이스 시드 데이터 생성 스크립트
 * 개발 및 테스트용 샘플 데이터를 생성합니다.
 */

const { db, initializeDatabase } = require('./db');

// 샘플 게시글 데이터
const samplePosts = [
  {
    title: "React 19의 새로운 기능들",
    content: "React 19에서 추가된 새로운 기능들을 살펴보겠습니다. 서버 컴포넌트, 동시성 기능, 그리고 성능 개선사항들이 포함되어 있습니다.",
    author: "김개발"
  },
  {
    title: "TypeScript 5.0 업데이트 가이드",
    content: "TypeScript 5.0의 주요 변경사항과 마이그레이션 가이드입니다. 새로운 타입 시스템과 컴파일러 개선사항을 다룹니다.",
    author: "이타입"
  },
  {
    title: "Tailwind CSS 4.0 베타 리뷰",
    content: "Tailwind CSS 4.0 베타 버전의 새로운 기능들을 살펴봅니다. 성능 개선과 새로운 유틸리티 클래스들이 추가되었습니다.",
    author: "박스타일"
  },
  {
    title: "Node.js 성능 최적화 팁",
    content: "Node.js 애플리케이션의 성능을 향상시키는 다양한 방법들을 소개합니다. 메모리 관리, 비동기 처리, 캐싱 전략 등을 다룹니다.",
    author: "최노드"
  },
  {
    title: "SQLite vs PostgreSQL 비교",
    content: "SQLite와 PostgreSQL의 장단점을 비교해보고, 각각 어떤 상황에서 사용하는 것이 좋은지 알아봅니다.",
    author: "정데이터"
  },
  {
    title: "웹 접근성 가이드라인",
    content: "웹 접근성을 향상시키기 위한 실용적인 가이드라인입니다. ARIA 속성, 키보드 네비게이션, 스크린 리더 지원 등을 다룹니다.",
    author: "한접근"
  },
  {
    title: "REST API 설계 베스트 프랙티스",
    content: "RESTful API를 설계할 때 고려해야 할 베스트 프랙티스들을 정리했습니다. URL 구조, HTTP 메서드, 상태 코드 등을 다룹니다.",
    author: "서레스트"
  },
  {
    title: "Git 워크플로우 전략",
    content: "팀 개발에서 효과적인 Git 워크플로우 전략들을 소개합니다. Git Flow, GitHub Flow, GitLab Flow 등을 비교합니다.",
    author: "김깃허브"
  },
  {
    title: "Docker 컨테이너 최적화",
    content: "Docker 컨테이너의 크기를 줄이고 성능을 향상시키는 방법들을 알아봅니다. 멀티 스테이지 빌드, 레이어 캐싱 등을 다룹니다.",
    author: "이도커"
  },
  {
    title: "JavaScript ES2024 새 기능",
    content: "JavaScript ES2024에서 추가된 새로운 기능들을 살펴봅니다. 새로운 메서드, 연산자, 그리고 문법 개선사항들을 다룹니다.",
    author: "박자바"
  },
  {
    title: "CSS Grid vs Flexbox 완벽 가이드",
    content: "CSS Grid와 Flexbox의 차이점과 각각의 사용 사례를 자세히 알아봅니다. 실제 예제와 함께 설명합니다.",
    author: "최씨에스"
  },
  {
    title: "웹 보안 체크리스트",
    content: "웹 애플리케이션 보안을 위한 필수 체크리스트입니다. XSS, CSRF, SQL 인젝션 등의 공격을 방어하는 방법을 다룹니다.",
    author: "강보안"
  },
  {
    title: "모바일 퍼스트 디자인 원칙",
    content: "모바일 퍼스트 접근법으로 반응형 웹사이트를 설계하는 방법을 알아봅니다. 미디어 쿼리와 유연한 레이아웃을 다룹니다.",
    author: "윤모바일"
  },
  {
    title: "웹팩 5 설정 가이드",
    content: "웹팩 5의 새로운 기능들과 최적화된 설정 방법을 소개합니다. 모듈 페더레이션, 트리 셰이킹 등을 다룹니다.",
    author: "조웹팩"
  },
  {
    title: "테스트 주도 개발(TDD) 실습",
    content: "TDD 방법론을 실제 프로젝트에 적용하는 방법을 단계별로 설명합니다. Jest와 Testing Library를 사용한 예제를 포함합니다.",
    author: "임테스트"
  },
  {
    title: "GraphQL vs REST API",
    content: "GraphQL과 REST API의 장단점을 비교하고, 각각 어떤 상황에서 사용하는 것이 좋은지 알아봅니다.",
    author: "황그래프"
  },
  {
    title: "마이크로서비스 아키텍처 입문",
    content: "마이크로서비스 아키텍처의 개념과 구현 방법을 소개합니다. 서비스 분리, 통신, 배포 전략 등을 다룹니다.",
    author: "신마이크로"
  },
  {
    title: "PWA 개발 가이드",
    content: "Progressive Web App을 개발하는 방법을 단계별로 설명합니다. 서비스 워커, 웹 앱 매니페스트 등을 다룹니다.",
    author: "오프로그레시브"
  },
  {
    title: "코드 리뷰 베스트 프랙티스",
    content: "효과적인 코드 리뷰를 위한 가이드라인입니다. 리뷰어와 작성자 모두를 위한 팁과 도구들을 소개합니다.",
    author: "유리뷰"
  },
  {
    title: "클린 코드 작성법",
    content: "읽기 쉽고 유지보수하기 좋은 클린 코드를 작성하는 방법을 알아봅니다. 네이밍, 함수 설계, 주석 작성법 등을 다룹니다.",
    author: "문클린"
  }
];

// 샘플 댓글 데이터 템플릿
const commentTemplates = [
  "정말 유용한 정보네요! 감사합니다.",
  "이런 내용을 찾고 있었는데 도움이 많이 되었습니다.",
  "실무에서 바로 적용해볼 수 있을 것 같아요.",
  "더 자세한 설명이 있으면 좋겠어요.",
  "비슷한 경험이 있는데 공감이 많이 됩니다.",
  "초보자도 이해하기 쉽게 설명해주셨네요.",
  "다음 포스트도 기대하겠습니다!",
  "코드 예제가 있으면 더 좋을 것 같아요.",
  "실제 프로젝트에서 어떻게 적용하셨나요?",
  "관련 자료나 레퍼런스도 공유해주시면 감사하겠습니다.",
  "이 방법 말고 다른 접근법도 있을까요?",
  "성능상 이슈는 없나요?",
  "브라우저 호환성은 어떤가요?",
  "테스트는 어떻게 작성하시나요?",
  "배포할 때 주의사항이 있나요?"
];

const commentAuthors = [
  "댓글러1", "댓글러2", "댓글러3", "댓글러4", "댓글러5",
  "개발자A", "개발자B", "개발자C", "학습자1", "학습자2",
  "시니어개발", "주니어개발", "풀스택개발", "프론트개발", "백엔드개발"
];

// 랜덤 요소 선택 함수
const getRandomElement = (array) => {
  return array[Math.floor(Math.random() * array.length)];
};

// 랜덤 개수 생성 함수 (min ~ max 사이)
const getRandomCount = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

// 게시글 삽입 함수
const insertPost = (post) => {
  return new Promise((resolve, reject) => {
    const query = `
      INSERT INTO posts (title, content, author, created_at, updated_at)
      VALUES (?, ?, ?, datetime('now', '+9 hours'), datetime('now', '+9 hours'))
    `;
    
    db.run(query, [post.title, post.content, post.author], function(err) {
      if (err) {
        reject(err);
      } else {
        resolve(this.lastID);
      }
    });
  });
};

// 댓글 삽입 함수
const insertComment = (postId, content, author) => {
  return new Promise((resolve, reject) => {
    const query = `
      INSERT INTO comments (post_id, content, author, created_at)
      VALUES (?, ?, ?, datetime('now', '+9 hours'))
    `;
    
    db.run(query, [postId, content, author], function(err) {
      if (err) {
        reject(err);
      } else {
        resolve(this.lastID);
      }
    });
  });
};

// 시드 데이터 생성 함수
const seedDatabase = async () => {
  try {
    console.log('시드 데이터 생성을 시작합니다...');
    
    let totalPosts = 0;
    let totalComments = 0;
    
    // 게시글 생성
    for (const post of samplePosts) {
      const postId = await insertPost(post);
      totalPosts++;
      
      // 각 게시글에 랜덤한 개수의 댓글 추가 (0~5개)
      const commentCount = getRandomCount(0, 5);
      
      for (let i = 0; i < commentCount; i++) {
        const content = getRandomElement(commentTemplates);
        const author = getRandomElement(commentAuthors);
        
        await insertComment(postId, content, author);
        totalComments++;
      }
      
      console.log(`게시글 "${post.title}" 생성 완료 (댓글 ${commentCount}개)`);
    }
    
    console.log(`\n시드 데이터 생성 완료!`);
    console.log(`- 게시글: ${totalPosts}개`);
    console.log(`- 댓글: ${totalComments}개`);
    
  } catch (error) {
    console.error('시드 데이터 생성 실패:', error);
    throw error;
  }
};

// 데이터베이스 초기화 및 시드 데이터 생성
const initializeWithSeed = async () => {
  try {
    console.log('데이터베이스 초기화 중...');
    await initializeDatabase();
    
    console.log('시드 데이터 생성 중...');
    await seedDatabase();
    
    console.log('데이터베이스 초기화 및 시드 데이터 생성이 완료되었습니다.');
    process.exit(0);
  } catch (error) {
    console.error('초기화 실패:', error);
    process.exit(1);
  }
};

// 스크립트가 직접 실행된 경우에만 실행
if (require.main === module) {
  initializeWithSeed();
}

module.exports = {
  seedDatabase,
  initializeWithSeed
};