import { BrowserRouter as Router, Routes, Route } from 'react-router';
import { AppProvider } from './contexts/AppContext';
import { Header, ToastContainer, GlobalLoading, ErrorBoundary } from './components';
import { PostList, PostDetail, PostForm } from './pages';

function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <Router>
          <div className="min-h-screen bg-gray-50">
            <Header />
            <main>
              <Routes>
                <Route path="/" element={<PostList />} />
                <Route path="/posts/new" element={<PostForm />} />
                <Route path="/posts/:id" element={<PostDetail />} />
                <Route path="/posts/:id/edit" element={<PostForm />} />
              </Routes>
            </main>
            
            {/* 전역 UI 컴포넌트들 */}
            <ToastContainer />
            <GlobalLoading />
          </div>
        </Router>
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;
