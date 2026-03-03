import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// This page isn't really needed since we redirect server-side,
// but useful as a fallback or loading screen
export default function Callback() {
  const navigate = useNavigate();
  useEffect(() => { navigate('/dashboard'); }, []);
  return <div>Connecting to Strava...</div>;
}