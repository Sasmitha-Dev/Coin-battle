import React, { createContext, useContext, useState, useEffect } from 'react';

const EconomyContext = createContext();

export const useEconomy = () => {
    return useContext(EconomyContext);
};

export const EconomyProvider = ({ children }) => {
    // Persistent state using localStorage
    const [coinBalance, setCoinBalance] = useState(() => {
        const saved = localStorage.getItem('ag_coin_balance');
        return saved ? parseInt(saved, 10) : 1000; // start with 1000 base coins for testing
    });
    
    useEffect(() => {
        localStorage.setItem('ag_coin_balance', coinBalance.toString());
    }, [coinBalance]);

    const addCoins = (amount) => {
        setCoinBalance(prev => prev + amount);
    };

    const deductCoins = (amount) => {
        if (coinBalance >= amount) {
            setCoinBalance(prev => prev - amount);
            return true; // Successfully deducted
        }
        return false; // Insufficient funds
    };

    return (
        <EconomyContext.Provider value={{ coinBalance, addCoins, deductCoins }}>
            {children}
        </EconomyContext.Provider>
    );
};
