import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Mic, MessageCircle, Home, Settings } from 'lucide-react';
import './Layout.css';

const navigation = [
    { name: 'Inicio', path: '/', icon: Home },
    { name: 'Texto a Tarjeta', path: '/text-capture', icon: BookOpen },
    { name: 'Práctica de Speaking', path: '/speaking', icon: Mic },
    { name: 'Conversación', path: '/conversation', icon: MessageCircle },
    { name: 'Configuración', path: '/settings', icon: Settings },
];

export default function Layout({ children }) {
    const location = useLocation();

    return (
        <div className="layout">
            <aside className="sidebar">
                <div className="sidebar-header">
                    <div className="logo">
                        <div className="logo-icon">🎓</div>
                        <h1 className="logo-text">English Master</h1>
                    </div>
                </div>

                <nav className="nav">
                    {navigation.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`nav-item ${isActive ? 'active' : ''}`}
                            >
                                <Icon size={20} />
                                <span>{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="sidebar-footer">
                    <p className="footer-text">
                        Powered by OpenAI + Anki
                    </p>
                </div>
            </aside>

            <main className="main-content">
                {children}
            </main>
        </div>
    );
}
