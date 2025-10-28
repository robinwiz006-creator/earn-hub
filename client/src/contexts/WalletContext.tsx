import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface WalletContextType {
  walletAddress: string | null;
  isConnected: boolean;
  connect: () => void;
  disconnect: () => void;
  isAdmin: boolean;
  isValidator: boolean;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);

  // Load wallet from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("walletAddress");
    if (saved) {
      setWalletAddress(saved);
    }
  }, []);

  const connect = () => {
    // Generate a mock wallet address for demo purposes
    const mockAddress = `WALLET_${Math.random().toString(36).substring(2, 11).toUpperCase()}`;
    setWalletAddress(mockAddress);
    localStorage.setItem("walletAddress", mockAddress);
  };

  const disconnect = () => {
    setWalletAddress(null);
    localStorage.removeItem("walletAddress");
  };

  // ⚠️ DEMO MODE: All users have admin/validator access for testing
  // For production, replace with proper role checking:
  // const isAdmin = ADMIN_ADDRESSES.includes(walletAddress);
  // or fetch roles from backend: const { data: roles } = useQuery(['/api/user/roles', walletAddress]);
  
  const DEMO_MODE = true; // Set to false for production role system
  
  const isAdmin = DEMO_MODE 
    ? !!walletAddress // Demo: all connected wallets are admins
    : walletAddress === "ADMIN_WALLET_ADDRESS"; // Production: specific admin addresses
    
  const isValidator = DEMO_MODE
    ? !!walletAddress // Demo: all connected wallets are validators
    : walletAddress === "ADMIN_WALLET_ADDRESS"; // Production: specific validator addresses

  return (
    <WalletContext.Provider
      value={{
        walletAddress,
        isConnected: !!walletAddress,
        connect,
        disconnect,
        isAdmin,
        isValidator,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within WalletProvider");
  }
  return context;
}
