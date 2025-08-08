"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

import { AdminDashboard } from "@/components/dashboards/admin-dashboard";
import { DoctorDashboard } from "@/components/dashboards/doctor-dashboard";
import { PatientDashboard } from "@/components/dashboards/patient-dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type UserData = {
  fullName: string;
  role: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDocRef = doc(db, "users", user.uid);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            setUserData(userDocSnap.data() as UserData);
          } else {
            // User doc doesn't exist, maybe redirect to complete profile or logout
            console.error("No user data found in Firestore!");
            router.push("/login");
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          router.push("/login");
        }
      } else {
        // User is not logged in
        router.push("/login");
      }
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-lg">
          <CardHeader>
             <Skeleton className="h-8 w-3/4 mx-auto" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-10 w-1/2 mx-auto" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!userData) {
     return (
       <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-lg text-center">
          <CardHeader>
            <CardTitle className="text-2xl font-headline text-destructive">
              Error
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p>No se pudieron cargar los datos del usuario.</p>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  const renderDashboard = () => {
    switch (userData.role) {
      case 'administrador':
        return <AdminDashboard user={userData} />;
      case 'doctor':
        return <DoctorDashboard user={userData} />;
      case 'paciente':
      default:
        return <PatientDashboard user={userData} />;
    }
  };

  return <div className="flex min-h-screen items-center justify-center bg-background p-4">{renderDashboard()}</div>;
}
