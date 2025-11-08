'use client';
import { useState } from 'react';
import Gol from './gol'


export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <main className="">
        {/* <PAGE /> */}
        <Gol />

    </main>
  );
}
