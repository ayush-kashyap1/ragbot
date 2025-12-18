import {Routes, Route } from 'react-router-dom';
import RegisterPage from './pages/register';
import LoginPage from "./pages/login.tsx";
import {ToastProvider} from "./components/toastProvider.tsx";
import ChatPage from "./pages/chatpage.tsx";
import Indexpage from "./pages/indexpage.tsx";
function App() {
  return (
      <>
          <Routes>
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/" element={<Indexpage/>} />
              <Route path="/chat">
                <Route index element={<ChatPage />} />
                <Route path=":sessionId" element={<ChatPage />} />
              </Route>
          </Routes>
          <ToastProvider/>
      </>
  );
}
export default App;