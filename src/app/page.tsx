"use client";

import { useEffect, useState } from "react";
import NavbarAndTicker from "@/components/landing/NavbarAndTicker";
import HeroSection from "@/components/landing/HeroSection";
import Anatomy3DStage from "@/components/landing/Anatomy3DStage";
import ServicesBentoGrid from "@/components/landing/ServicesBentoGrid";
import WorkflowAndInspection from "@/components/landing/WorkflowAndInspection";
import ReviewsAndLocation from "@/components/landing/ReviewsAndLocation";
import BookingDrawer from "@/components/landing/BookingDrawer";
import type { FuelType, VehicleSegment } from "@/data/workshop";

export default function HomePage() {
  const [theme, setTheme] = useState<"dark" | "light">("light");
  const [vehicleSegment, setVehicleSegment] =
    useState<VehicleSegment>("Sedan");
  const [fuelType, setFuelType] = useState<FuelType>("Petrol");
  const [selectedPackages, setSelectedPackages] = useState<string[]>([
    "periodic-maintenance",
  ]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("autocare-theme");
    if (saved === "light" || saved === "dark") {
      setTheme(saved);
      document.documentElement.classList.toggle("dark", saved === "dark");
    }
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      localStorage.setItem("autocare-theme", next);
      return next;
    });
  };

  const togglePackage = (packageId: string) => {
    setSelectedPackages((prev) =>
      prev.includes(packageId)
        ? prev.filter((id) => id !== packageId)
        : [...prev, packageId]
    );
  };

  const bookServiceFrom3D = (packageId: string) => {
    setSelectedPackages((prev) =>
      prev.includes(packageId) ? prev : [...prev, packageId]
    );
    setDrawerOpen(true);
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <NavbarAndTicker
        selectedCount={selectedPackages.length}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenBooking={() => setDrawerOpen(true)}
      />

      <main>
        <HeroSection onOpenBooking={() => setDrawerOpen(true)} />

        <Anatomy3DStage onBookService={bookServiceFrom3D} />

        <ServicesBentoGrid
          vehicleSegment={vehicleSegment}
          fuelType={fuelType}
          selectedPackages={selectedPackages}
          onChangeVehicle={setVehicleSegment}
          onChangeFuel={setFuelType}
          onTogglePackage={togglePackage}
        />

        <WorkflowAndInspection />

        <ReviewsAndLocation onOpenBooking={() => setDrawerOpen(true)} />
      </main>

      <BookingDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        vehicleSegment={vehicleSegment}
        fuelType={fuelType}
        selectedPackages={selectedPackages}
        onChangeVehicle={setVehicleSegment}
        onChangeFuel={setFuelType}
        onTogglePackage={togglePackage}
      />
    </div>
  );
}
