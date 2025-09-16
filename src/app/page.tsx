"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function Home() {
  

  
  return (
    <div className=" flex justify-center items-center h-screen">
      <Button>
        <Link href="/auth/login">
          Login
        </Link>
      </Button>      
    </div>
  );
}
