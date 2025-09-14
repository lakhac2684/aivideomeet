'use client';

import {useState} from 'react';
import {VideoGenerator} from '@/components/video-generator';
import {PasswordProtection} from '@/components/password-protection';

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  return isAuthenticated ? (
    <VideoGenerator />
  ) : (
    <PasswordProtection onSuccess={() => setIsAuthenticated(true)} />
  );
}