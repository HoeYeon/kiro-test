# Design Document: Pagination

## Overview

이 문서는 블로그 플랫폼의 게시글 목록 페이지네이션 기능에 대한 설계를 정의합니다. 백엔드 API에서 offset 기반 페이지네이션을 구현하고, 프론트엔드에서 직관적인 페이지네이션 UI를 제공합니다.

### 설계 목표
- 대량의 게시글을 효율적으로 탐색할 수 있는 페이지네이션 제공
- URL 기반 페이지 상태 관리로 북마크/공유 지원
- 재사용 가능한 페이지네이션 컴포넌트 설계
- 백엔드-프론트엔드 간 일관된 데이터 구조

## Architecture

```mermaid
sequenceDiagram
    participant User
    participant Frontend as Frontend (React)
    participant Router as React Router
    participant API as API Server (Express)
    participant DB as SQLite

    User->>Frontend: 페이지 접근/변경
    Frontend->>Router: URL 쿼리 파라미터 업데이트
    Router->>Frontend: 파라미터 파싱
    Frontend->>API: GET /api/posts?page=1&limit=10
    API->>DB: SELECT with LIMIT/OFFSET
    DB-->>API: 게시글 데이터
    API->>DB: SELECT COUNT(*)
    DB-->>API: 전체 개수
    API-->>Frontend: PaginatedResponse
    Frontend-->>User: 페이지네이션된 목록 표시
```

### 시스템 구성

1. **Backend Layer (API Server)**
   - 쿼리 파라미터 파싱 및 유효성 검증
   - LIMIT/OFFSET 기반 SQL 쿼리 실행
   - 페이지네이션 메타데이터 계산 및 응답

2. **Frontend Layer (React Application)**
   - URL 쿼리 파라미터 기반 상태 관리
   - 페이지네이션 컴포넌트 렌더링
   - API 호출 및 데이터 표시

## Components and Interfaces

### Backend Components

#### 1. Pagination Utility (`api/utils/pagination.js`)
```javascript
/**
 * 페이지네이션 파라미터 파싱 및 유효성 검증
 * @param {object} query - Express req.query 객체
 * @returns {{ page: number, limit: number, offset: number, isValid: boolean, errors: string[] }}
 */
function parsePaginationParams(query) { }

/**
 * 페이지네이션 응답 객체 생성
 * @param {Array} data - 데이터 배열
 * @param {number} totalCount - 전체 데이터 개수
 * @param {number} page - 현재 페이지
 * @param {number} limit - 페이지당 개수
 * @returns {PaginatedResponse}
 */
function createPaginatedResponse(data, totalCount, page, limit) { }
```

#### 2. Posts Route 수정 (`api/routes/posts.js`)
- GET /api/posts 엔드포인트에 페이지네이션 로직 추가
- 쿼리 파라미터: `page` (기본값: 1), `limit` (기본값: 10)

### Frontend Components

#### 1. Pagination Component (`frontend/src/components/Pagination.tsx`)
```typescript
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  maxVisiblePages?: number; // 기본값: 7
}
```

#### 2. PageSizeSelector Component (`frontend/src/components/PageSizeSelector.tsx`)
```typescript
interface PageSizeSelectorProps {
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  options?: number[]; // 기본값: [10, 20, 50]
}
```

#### 3. usePagination Hook (`frontend/src/hooks/usePagination.ts`)
```typescript
interface UsePaginationOptions {
  defaultPage?: number;
  defaultPageSize?: number;
}

interface UsePaginationReturn {
  page: number;
  pageSize: number;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
}
```

## Data Models

### Backend Response Types

#### PaginatedResponse (API 응답)
```typescript
interface PaginatedResponse<T> {
  posts: T[];           // 현재 페이지의 게시글 배열
  totalCount: number;   // 전체 게시글 수
  totalPages: number;   // 전체 페이지 수
  currentPage: number;  // 현재 페이지 번호
  pageSize: number;     // 페이지당 게시글 수
}
```

### Frontend Types

#### PaginationInfo
```typescript
interface PaginationInfo {
  totalCount: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

interface PaginatedPosts {
  posts: Post[];
  pagination: PaginationInfo;
}
```

### API Request Parameters

| Parameter | Type   | Default | Min | Max | Description |
|-----------|--------|---------|-----|-----|-------------|
| page      | number | 1       | 1   | -   | 요청할 페이지 번호 |
| limit     | number | 10      | 1   | 100 | 페이지당 게시글 수 |

### SQL Query Pattern
```sql
-- 게시글 목록 조회 (페이지네이션)
SELECT id, title, author, created_at, updated_at 
FROM posts 
ORDER BY created_at DESC
LIMIT ? OFFSET ?;

-- 전체 개수 조회
SELECT COUNT(*) as count FROM posts;
```



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Default pagination parameters
*For any* API 요청에서 page와 limit 파라미터가 제공되지 않을 때, 응답은 page=1, limit=10의 기본값이 적용된 결과를 반환해야 한다.
**Validates: Requirements 1.1, 3.2, 3.3**

### Property 2: Correct offset calculation
*For any* 유효한 page와 limit 값에 대해, 반환되는 게시글은 `(page - 1) * limit` offset부터 시작하는 정확한 데이터여야 한다.
**Validates: Requirements 1.2, 3.1**

### Property 3: Response structure completeness
*For any* 페이지네이션 API 응답은 posts 배열, totalCount, totalPages, currentPage, pageSize 필드를 모두 포함해야 한다.
**Validates: Requirements 1.3, 3.6**

### Property 4: Total pages calculation
*For any* totalCount와 pageSize에 대해, totalPages는 `Math.ceil(totalCount / pageSize)`와 같아야 한다.
**Validates: Requirements 1.3**

### Property 5: Invalid parameter rejection
*For any* page < 1 또는 limit < 1 또는 limit > 100인 파라미터에 대해, API는 유효성 검증 오류를 반환해야 한다.
**Validates: Requirements 3.4, 3.5**

### Property 6: Page numbers generation with ellipsis
*For any* totalPages > 7이고 임의의 currentPage에 대해, 생성된 페이지 번호 배열은 첫 페이지, 마지막 페이지, 현재 페이지 주변 페이지를 포함하고 적절한 위치에 말줄임표를 포함해야 한다.
**Validates: Requirements 2.4**

### Property 7: Page size change resets to first page
*For any* pageSize 변경 시, currentPage는 1로 리셋되어야 한다.
**Validates: Requirements 5.2**

### Property 8: Pagination info text accuracy
*For any* pagination 상태(currentPage, pageSize, totalCount)에 대해, 표시 범위 텍스트는 정확한 시작/끝 인덱스를 포함해야 한다.
**Validates: Requirements 6.1**

## Error Handling

### Backend Error Handling

| Error Case | HTTP Status | Error Code | Message |
|------------|-------------|------------|---------|
| page < 1 | 400 | INVALID_PAGE | 페이지 번호는 1 이상이어야 합니다 |
| limit < 1 | 400 | INVALID_LIMIT | 페이지당 개수는 1 이상이어야 합니다 |
| limit > 100 | 400 | INVALID_LIMIT | 페이지당 개수는 100 이하여야 합니다 |
| page가 숫자가 아님 | 400 | INVALID_PAGE | 유효한 페이지 번호를 입력해주세요 |
| limit가 숫자가 아님 | 400 | INVALID_LIMIT | 유효한 페이지당 개수를 입력해주세요 |
| 데이터베이스 오류 | 500 | DATABASE_ERROR | 데이터 조회 중 오류가 발생했습니다 |

### Frontend Error Handling

- **네트워크 오류**: 재시도 버튼과 함께 오류 메시지 표시
- **유효하지 않은 URL 파라미터**: 첫 번째 페이지로 자동 리다이렉트
- **빈 결과**: 페이지네이션 컴포넌트 숨김, 빈 상태 UI 표시

## Testing Strategy

### Property-Based Testing

**테스트 라이브러리**: fast-check (TypeScript/JavaScript용 PBT 라이브러리)

각 속성 기반 테스트는 최소 100회 반복 실행됩니다.

#### Backend Property Tests (`api/__tests__/pagination.property.test.js`)
- Property 1: 기본 파라미터 적용 테스트
- Property 2: Offset 계산 정확성 테스트
- Property 3: 응답 구조 완전성 테스트
- Property 4: totalPages 계산 테스트
- Property 5: 유효하지 않은 파라미터 거부 테스트

#### Frontend Property Tests (`frontend/src/__tests__/pagination.property.test.ts`)
- Property 6: 페이지 번호 생성 로직 테스트
- Property 7: pageSize 변경 시 페이지 리셋 테스트
- Property 8: 표시 범위 텍스트 정확성 테스트

### Unit Tests

#### Backend Unit Tests
- `parsePaginationParams` 함수 테스트
- `createPaginatedResponse` 함수 테스트
- GET /api/posts 엔드포인트 통합 테스트

#### Frontend Unit Tests
- `Pagination` 컴포넌트 렌더링 테스트
- `PageSizeSelector` 컴포넌트 테스트
- `usePagination` 훅 테스트
- 경계 조건 테스트 (첫 페이지, 마지막 페이지)

### Test Annotation Format
모든 속성 기반 테스트는 다음 형식의 주석을 포함합니다:
```
**Feature: pagination, Property {number}: {property_text}**
```
