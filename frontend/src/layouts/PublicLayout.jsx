import { Outlet } from 'react-router-dom';
import { Footer } from '../components/common/Footer.jsx';
import { Navbar } from '../components/common/Navbar.jsx';

export const PublicLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};
