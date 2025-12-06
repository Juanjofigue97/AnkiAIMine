import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import TextCapture from './pages/TextCapture';
import Speaking from './pages/Speaking';
import Conversation from './pages/Conversation';
import './index.css';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/text-capture" element={<TextCapture />} />
          <Route path="/speaking" element={<Speaking />} />
          <Route path="/conversation" element={<Conversation />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
