import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AuthGuard from './components/AuthGuard';
import Layout from './components/Layout';
import Demos from './pages/Demos';
import Upload from './pages/Upload';
import DemoViewer from './pages/DemoViewer';

function App() {
  return (
    <>
      <Toaster position="bottom-right" toastOptions={{
        style: {
          background: '#1e293b',
          color: '#fff',
          border: '1px solid #334155'
        }
      }} />
      <Routes>
        <Route path="/" element={<Navigate to="/demos" replace />} />
        
        <Route element={<AuthGuard />}>
          {/* Main App Layout Routes */}
          <Route element={<Layout />}>
            <Route path="/demos" element={<Demos />} />
            <Route path="/upload" element={<Upload />} />
          </Route>
          
          {/* Full Screen Viewer Route */}
          <Route path="/d/:slug" element={<DemoViewer />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
