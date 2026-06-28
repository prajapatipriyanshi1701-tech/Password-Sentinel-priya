import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Eye, EyeOff, Copy, Check, X, AlertTriangle, Fingerprint, Activity, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { analyzePassword } from '@/lib/password-analysis';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

export function PasswordChecker() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();

  const analysis = useMemo(() => analyzePassword(password), [password]);

  const copyToClipboard = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      toast({
        title: "Copied to clipboard",
        description: "Password has been copied.",
      });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Failed to copy",
        description: "Could not copy password to clipboard.",
      });
    }
  };

  const getStrengthColor = (score: number) => {
    if (password.length === 0) return 'bg-muted';
    switch (score) {
      case 0: return 'bg-red-500'; // Very Weak
      case 1: return 'bg-orange-500'; // Weak
      case 2: return 'bg-yellow-500'; // Fair
      case 3: return 'bg-lime-500'; // Strong
      case 4: return 'bg-green-500'; // Very Strong
      default: return 'bg-muted';
    }
  };

  const requirements = [
    { label: "At least 8 characters", met: analysis.length >= 8 },
    { label: "At least 12 characters", met: analysis.length >= 12 },
    { label: "Contains uppercase letter", met: analysis.hasUppercase },
    { label: "Contains lowercase letter", met: analysis.hasLowercase },
    { label: "Contains number", met: analysis.hasNumber },
    { label: "Contains special character", met: analysis.hasSpecialChar },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8">
      <div className="text-center space-y-3 mb-10">
        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-2">
          <ShieldCheck className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-foreground">PassCheck</h1>
        <p className="text-muted-foreground text-lg">
          Analyze the strength and resilience of your password
        </p>
      </div>

      <Card className="border-border bg-card/50 backdrop-blur-xl shadow-2xl">
        <CardContent className="p-6 sm:p-8 space-y-8">
          <div className="space-y-4">
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Enter a password to analyze..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-24 font-mono text-lg py-6 bg-background/50 focus-visible:ring-primary/50"
                data-testid="input-password"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                  data-testid="button-toggle-visibility"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-muted-foreground hover:text-foreground"
                  onClick={copyToClipboard}
                  disabled={!password}
                  data-testid="button-copy"
                  aria-label="Copy password"
                >
                  <Copy className="h-5 w-5" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm font-medium">
                <span className="text-muted-foreground uppercase tracking-wider text-xs">Strength</span>
                <span 
                  data-testid="text-strength-level"
                  className={`
                    ${password.length === 0 ? 'text-muted-foreground' : 
                      analysis.strengthScore <= 1 ? 'text-red-400' :
                      analysis.strengthScore === 2 ? 'text-yellow-400' :
                      'text-green-400'
                    }
                  `}
                >
                  {analysis.strengthLevel}
                </span>
              </div>
              
              <div className="flex gap-1.5 h-2 w-full">
                {[0, 1, 2, 3, 4].map((index) => (
                  <motion.div
                    key={index}
                    className={`flex-1 rounded-full ${index <= analysis.strengthScore && password.length > 0 ? getStrengthColor(analysis.strengthScore) : 'bg-muted/50'}`}
                    initial={{ opacity: 0, scaleX: 0 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    data-testid={`indicator-strength-${index}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <Check className="w-4 h-4" /> Requirements
              </h3>
              <ul className="space-y-3">
                {requirements.map((req, i) => (
                  <motion.li 
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: 0.1 + i * 0.05 }}
                    className="flex items-center gap-3 text-sm"
                    data-testid={`text-req-${i}`}
                  >
                    <div className={`flex items-center justify-center w-5 h-5 rounded-full ${req.met ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}`}>
                      {req.met ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                    </div>
                    <span className={req.met ? 'text-foreground' : 'text-muted-foreground'}>
                      {req.label}
                    </span>
                  </motion.li>
                ))}
              </ul>
            </div>

            <div className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4" /> Analysis
                </h3>
                
                <div className="bg-background/50 rounded-lg p-4 space-y-4 border border-border/50">
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Est. Crack Time</span>
                    </div>
                    <div className="font-mono text-lg font-medium" data-testid="text-crack-time">
                      {password.length === 0 ? '-' : analysis.crackTimeHuman}
                    </div>
                  </div>

                  <Separator className="bg-border/50" />

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Fingerprint className="w-3.5 h-3.5" /> Entropy
                      </div>
                      <div className="font-mono text-sm" data-testid="text-entropy">
                        {password.length === 0 ? '-' : `${Math.round(analysis.entropy)} bits`}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs text-muted-foreground">Length</div>
                      <div className="font-mono text-sm" data-testid="text-length">
                        {analysis.length} chars
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <div className="text-center text-xs text-muted-foreground/60 max-w-lg mx-auto">
        <p>
          This tool runs entirely in your browser. No passwords are ever sent to a server or stored anywhere.
        </p>
      </div>
    </div>
  );
}