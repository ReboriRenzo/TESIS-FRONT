"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/AuthProvider";
import { log } from "@/lib/utils";
import GestorDB from "@/components/dashboard/GestorDB";
export default function HomePage() {



  return (
      <div className="container mx-auto p-6">
        <GestorDB />
    </div>
  )
}