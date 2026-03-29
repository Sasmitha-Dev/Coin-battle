import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useEconomy } from '../context/EconomyContext';
import { Coins, Menu, X, Home, LayoutDashboard, ShoppingCart, Swords, Users } from 'lucide-react';
import './Navigation.css';

const Navigation = () => {
    const { coinBalance } = useEconomy();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

    const navLinks = [
        { path: '/', name: 'Home', icon: <Home size={20} /> },
        { path: '/dashboard', name: 'Dashboard', icon: <LayoutDashboard size={20} /> },
        { path: '/matchmaking', name: 'Matchmaking', icon: <Swords size={20} /> },
        { path: '/team', name: 'Team', icon: <Users size={20} /> },
        { path: '/store', name: 'Store', icon: <ShoppingCart size={20} /> },
    ];

    return (
        <header className="glass-panel nav-header">
            <div className="nav-logo">
                <Coins className="text-cyan float-anim" size={32} />
                <span className="text-gradient logo-text">COIN-BATTLE</span>
            </div>

            <nav className={`nav-menu ${isMenuOpen ? 'open' : ''}`}>
                {navLinks.map((link) => (
                    <NavLink
                        key={link.path}
                        to={link.path}
                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                        onClick={() => setIsMenuOpen(false)}
                    >
                        {link.icon}
                        <span className="nav-link-text">{link.name}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="nav-actions">
                <div className="balance-badge">
                    <Coins className="text-cyan" size={18} />
                    <span className="balance-text">{coinBalance.toLocaleString()}</span>
                </div>

                <button className="mobile-toggle" onClick={toggleMenu}>
                    {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
                </button>
            </div>
        </header>
    );
};

export default Navigation;
