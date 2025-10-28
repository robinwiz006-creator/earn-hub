import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Wallet } from 'lucide-react';
import { useWallet } from '@/contexts/WalletContext';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';

export default function WalletButton() {
  const { walletAddress, isConnected, connect, disconnect } = useWallet();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Check if user already exists
  const { data: existingUser, isLoading: checkingUser } = useQuery({
    queryKey: ["/api/user", walletAddress],
    enabled: isConnected && !!walletAddress,
    retry: false,
  });

  // Initialize user account mutation
  const initializeMutation = useMutation({
    mutationFn: async () => {
      if (!walletAddress) {
        throw new Error("Wallet address not available");
      }
      return apiRequest("POST", "/api/user", { walletAddress });
    },
    onSuccess: () => {
      // Invalidate user queries with predicate to catch all variations
      queryClient.invalidateQueries({ 
        predicate: (query) => query.queryKey[0] === "/api/user"
      });
      toast({
        title: "Account Initialized!",
        description: "Your account is ready to start earning.",
      });
      setLocation("/dashboard");
    },
    onError: (error: any) => {
      toast({
        title: "Initialization Failed",
        description: error.message || "Failed to create account. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Auto-initialize user when wallet connects
  useEffect(() => {
    if (isConnected && walletAddress && !checkingUser && !existingUser && !initializeMutation.isPending) {
      // User is connected but doesn't have an account - initialize
      initializeMutation.mutate();
    }
  }, [isConnected, walletAddress, existingUser, checkingUser]);

  const handleClick = async () => {
    if (isConnected) {
      disconnect();
    } else {
      connect();
      // Initialization will happen automatically via useEffect
    }
  };

  return (
    <Button 
      size="lg" 
      onClick={handleClick}
      disabled={initializeMutation.isPending || checkingUser}
      data-testid="button-wallet"
    >
      <Wallet className="mr-2 h-5 w-5" />
      {checkingUser 
        ? 'Checking account...' 
        : initializeMutation.isPending 
          ? 'Setting up...' 
          : isConnected 
            ? 'Disconnect Wallet' 
            : 'Connect Wallet'}
    </Button>
  );
}
