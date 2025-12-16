# Requirements Document

## Introduction

이 문서는 블로그 플랫폼의 게시글 목록에 페이지네이션 기능을 추가하기 위한 요구사항을 정의합니다. 페이지네이션은 백엔드 API와 프론트엔드 UI 양쪽에서 구현되어, 대량의 게시글을 효율적으로 탐색할 수 있도록 합니다.

## Glossary

- **Pagination_System**: 게시글 목록을 페이지 단위로 분할하여 제공하는 시스템
- **Page**: 한 번에 표시되는 게시글의 집합
- **Page_Size**: 한 페이지에 표시되는 게시글의 수
- **Current_Page**: 현재 사용자가 보고 있는 페이지 번호
- **Total_Pages**: 전체 게시글을 Page_Size로 나눈 총 페이지 수
- **Total_Count**: 전체 게시글의 총 개수
- **Offset**: 데이터베이스 쿼리에서 건너뛸 레코드 수
- **API_Server**: Express.js 기반 백엔드 서버
- **Frontend_Application**: React 기반 프론트엔드 애플리케이션

## Requirements

### Requirement 1

**User Story:** As a 사용자, I want to 게시글 목록을 페이지 단위로 나누어 볼 수 있기를, so that 대량의 게시글을 효율적으로 탐색할 수 있다.

#### Acceptance Criteria

1. WHEN a 사용자가 게시글 목록 페이지에 접근할 때 THEN THE Pagination_System SHALL 기본 Page_Size인 10개의 게시글을 첫 번째 페이지에 표시한다
2. WHEN a 사용자가 특정 페이지 번호를 선택할 때 THEN THE Pagination_System SHALL 해당 페이지의 게시글 목록을 표시한다
3. WHEN a API_Server가 페이지네이션 요청을 처리할 때 THEN THE API_Server SHALL Total_Count와 Total_Pages 정보를 응답에 포함한다

### Requirement 2

**User Story:** As a 사용자, I want to 페이지 간 이동을 위한 네비게이션 UI를 사용할 수 있기를, so that 원하는 페이지로 쉽게 이동할 수 있다.

#### Acceptance Criteria

1. WHEN a 게시글 목록이 표시될 때 THEN THE Frontend_Application SHALL 현재 페이지 번호, 이전/다음 버튼, 페이지 번호 목록을 포함한 페이지네이션 컴포넌트를 표시한다
2. WHEN a 사용자가 첫 번째 페이지에 있을 때 THEN THE Pagination_System SHALL 이전 페이지 버튼을 비활성화 상태로 표시한다
3. WHEN a 사용자가 마지막 페이지에 있을 때 THEN THE Pagination_System SHALL 다음 페이지 버튼을 비활성화 상태로 표시한다
4. WHEN a Total_Pages가 7개를 초과할 때 THEN THE Frontend_Application SHALL 현재 페이지 주변의 페이지 번호와 처음/마지막 페이지 번호를 말줄임표와 함께 표시한다

### Requirement 3

**User Story:** As a 개발자, I want to 백엔드 API가 페이지네이션 파라미터를 처리할 수 있기를, so that 프론트엔드에서 필요한 데이터만 요청할 수 있다.

#### Acceptance Criteria

1. WHEN a API_Server가 GET /api/posts 요청을 받을 때 THEN THE API_Server SHALL page와 limit 쿼리 파라미터를 처리한다
2. WHEN a page 파라미터가 제공되지 않을 때 THEN THE API_Server SHALL 기본값 1을 사용한다
3. WHEN a limit 파라미터가 제공되지 않을 때 THEN THE API_Server SHALL 기본값 10을 사용한다
4. WHEN a limit 파라미터가 1 미만이거나 100 초과일 때 THEN THE API_Server SHALL 유효성 검증 오류를 반환한다
5. WHEN a page 파라미터가 1 미만일 때 THEN THE API_Server SHALL 유효성 검증 오류를 반환한다
6. WHEN a API_Server가 페이지네이션 응답을 생성할 때 THEN THE API_Server SHALL posts 배열, totalCount, totalPages, currentPage, pageSize 필드를 포함한 JSON 객체를 반환한다

### Requirement 4

**User Story:** As a 사용자, I want to URL을 통해 특정 페이지에 직접 접근할 수 있기를, so that 페이지 링크를 공유하거나 북마크할 수 있다.

#### Acceptance Criteria

1. WHEN a 사용자가 URL 쿼리 파라미터로 페이지 번호를 지정할 때 THEN THE Frontend_Application SHALL 해당 페이지의 게시글 목록을 표시한다
2. WHEN a 사용자가 페이지를 변경할 때 THEN THE Frontend_Application SHALL URL 쿼리 파라미터를 업데이트한다
3. WHEN a URL의 페이지 번호가 유효하지 않을 때 THEN THE Frontend_Application SHALL 첫 번째 페이지로 리다이렉트한다

### Requirement 5

**User Story:** As a 사용자, I want to 페이지당 표시할 게시글 수를 선택할 수 있기를, so that 선호하는 방식으로 목록을 볼 수 있다.

#### Acceptance Criteria

1. WHEN a 게시글 목록이 표시될 때 THEN THE Frontend_Application SHALL 페이지당 게시글 수 선택 드롭다운을 표시한다
2. WHEN a 사용자가 페이지당 게시글 수를 변경할 때 THEN THE Pagination_System SHALL 선택된 수만큼의 게시글을 표시하고 첫 번째 페이지로 이동한다
3. WHERE 페이지당 게시글 수 옵션이 제공될 때 THE Frontend_Application SHALL 10, 20, 50 옵션을 제공한다

### Requirement 6

**User Story:** As a 사용자, I want to 페이지네이션 상태에 대한 정보를 볼 수 있기를, so that 현재 위치와 전체 데이터 규모를 파악할 수 있다.

#### Acceptance Criteria

1. WHEN a 게시글 목록이 표시될 때 THEN THE Frontend_Application SHALL 전체 게시글 수와 현재 표시 범위를 텍스트로 표시한다
2. WHEN a 게시글이 없을 때 THEN THE Frontend_Application SHALL 페이지네이션 컴포넌트를 숨기고 빈 상태 메시지를 표시한다
