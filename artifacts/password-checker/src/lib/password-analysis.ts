import { useState } from 'react';

export type StrengthLevel = 'Very Weak' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';

export interface PasswordAnalysis {
  length: number;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  hasSpecialChar: boolean;
  charsetSize: number;
  entropy: number;
  crackTimeSeconds: number;
  crackTimeHuman: string;
  strengthLevel: StrengthLevel;
  strengthScore: number; // 0 to 4
}

export function analyzePassword(password: string): PasswordAnalysis {
  const length = password.length;
  
  const hasLowercase = /[a-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[^a-zA-Z0-9]/.test(password);

  let charsetSize = 0;
  if (hasLowercase) charsetSize += 26;
  if (hasUppercase) charsetSize += 26;
  if (hasNumber) charsetSize += 10;
  if (hasSpecialChar) charsetSize += 32;

  // If password is empty, charsetSize is 0, but mathematically we should handle it
  const entropy = length > 0 && charsetSize > 0 
    ? Math.log2(Math.pow(charsetSize, length)) 
    : 0;

  // 10e10 guesses per second (100 billion)
  const guessesPerSecond = 100_000_000_000;
  const totalPossibleCombinations = Math.pow(charsetSize, length);
  const crackTimeSeconds = length > 0 && charsetSize > 0 
    ? totalPossibleCombinations / guessesPerSecond 
    : 0;

  const crackTimeHuman = formatCrackTime(crackTimeSeconds);

  let strengthScore = 0;
  if (length >= 8) strengthScore += 1;
  if (length >= 12) strengthScore += 1;
  if (hasUppercase && hasLowercase) strengthScore += 1;
  if (hasNumber && hasSpecialChar) strengthScore += 1;
  if (entropy > 60) strengthScore += 1;

  // Cap at 4
  strengthScore = Math.min(4, Math.max(0, strengthScore));
  if (length === 0) strengthScore = 0;

  const levels: StrengthLevel[] = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  const strengthLevel = length === 0 ? 'Very Weak' : levels[strengthScore];

  return {
    length,
    hasUppercase,
    hasLowercase,
    hasNumber,
    hasSpecialChar,
    charsetSize,
    entropy,
    crackTimeSeconds,
    crackTimeHuman,
    strengthLevel,
    strengthScore
  };
}

function formatCrackTime(seconds: number): string {
  if (seconds < 1) return 'instantly';
  
  const minutes = seconds / 60;
  if (minutes < 60) return `${Math.round(minutes)} minutes`;
  
  const hours = minutes / 60;
  if (hours < 24) return `${Math.round(hours)} hours`;
  
  const days = hours / 24;
  if (days < 30) return `${Math.round(days)} days`;
  
  const months = days / 30;
  if (months < 12) return `${Math.round(months)} months`;
  
  const years = days / 365;
  if (years < 100) return `${Math.round(years)} years`;
  if (years < 1000) return `${Math.round(years / 10) * 10} years`;
  if (years < 1_000_000) return `${Math.round(years / 1000)} thousand years`;
  if (years < 1_000_000_000) return `${Math.round(years / 1_000_000)} million years`;
  if (years < 1_000_000_000_000) return `${Math.round(years / 1_000_000_000)} billion years`;
  
  return 'trillions of years';
}
