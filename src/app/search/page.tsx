"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Download,
  Droplet,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
} from "lucide-react";
import { toast } from "sonner";

import { PublicShell } from "@/components/shared/PublicShell";
import { CardGridSkeleton } from "@/components/shared/PageSkeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiFetch } from "@/lib/api";
import { DISTRICTS, getUpazilasByDistrictName } from "@/lib/geocode";
import { exportDonorsToPDF, type DonorSearchItem } from "@/lib/export-donors-pdf";
import { BLOOD_GROUPS } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

interface SearchResponse {
  success: boolean;
  data: DonorSearchItem[];
  meta: { total: number };
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function SearchDonorsPage() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");

  const [donors, setDonors] = useState<DonorSearchItem[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastFilters, setLastFilters] = useState<{
    bloodGroup?: string;
    district?: string;
    upazila?: string;
  }>({});

  const upazilas = district ? getUpazilasByDistrictName(district) : [];

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();

    if (!bloodGroup && !district && !upazila) {
      toast.error("Select at least a blood group, district, or upazila to search.");
      return;
    }

    setLoading(true);
    setHasSearched(true);
    try {
      const params = new URLSearchParams();
      if (bloodGroup) params.set("bloodGroup", bloodGroup);
      if (district) params.set("district", district);
      if (upazila) params.set("upazila", upazila);

      const res = await apiFetch<SearchResponse>(
        `/api/donors/search?${params.toString()}`
      );
      setDonors(res.data);
      setLastFilters({ bloodGroup, district, upazila });

      if (res.data.length === 0) {
        toast.info("No matching donors found for those filters.");
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to search donors. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setBloodGroup("");
    setDistrict("");
    setUpazila("");
    setDonors([]);
    setHasSearched(false);
    setLastFilters({});
  }

  function handleDownloadPDF() {
    if (donors.length === 0) return;
    exportDonorsToPDF(donors, lastFilters);
    toast.success("Donor list downloaded as PDF.");
  }

  return (
    <PublicShell>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <Badge className="mb-3 border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEF2F2]">
            <Search className="mr-1.5 h-3.5 w-3.5" />
            Donor Directory
          </Badge>
          <h1 className="font-heading text-3xl font-extrabold text-[#0F172A] sm:text-4xl">
            Search Blood Donors
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Filter active donors by blood group, district, and upazila. Matching
            donors will appear below after you click{" "}
            <span className="font-semibold text-[#0F172A]">Search</span>.
          </p>
        </div>

        {/* Search Form */}
        <Card className="mb-8 border-slate-200 bg-white shadow-sm">
          <CardContent className="p-5 sm:p-6">
            <form
              onSubmit={handleSearch}
              className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="search-blood-group">Blood Group</Label>
                <Select
                  value={bloodGroup || undefined}
                  onValueChange={(value) => setBloodGroup(value ?? "")}
                >
                  <SelectTrigger id="search-blood-group" className="w-full bg-white">
                    <SelectValue placeholder="Select blood group" />
                  </SelectTrigger>
                  <SelectContent>
                    {BLOOD_GROUPS.map((group) => (
                      <SelectItem key={group} value={group}>
                        {group}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="search-district">District</Label>
                <Select
                  value={district || undefined}
                  onValueChange={(value) => {
                    setDistrict(value ?? "");
                    setUpazila("");
                  }}
                >
                  <SelectTrigger id="search-district" className="w-full bg-white">
                    <SelectValue placeholder="Select district" />
                  </SelectTrigger>
                  <SelectContent>
                    {DISTRICTS.map((item) => (
                      <SelectItem key={item.id} value={item.name}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="search-upazila">Upazila</Label>
                <Select
                  value={upazila || undefined}
                  disabled={!district}
                  onValueChange={(value) => setUpazila(value ?? "")}
                >
                  <SelectTrigger id="search-upazila" className="w-full bg-white">
                    <SelectValue
                      placeholder={district ? "Select upazila" : "Select district first"}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {upazilas.map((item) => (
                      <SelectItem key={item.id} value={item.name}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end gap-2">
                <Button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-[#B91C1C] text-white hover:bg-[#991B1B]"
                >
                  {loading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="mr-2 h-4 w-4" />
                  )}
                  Search
                </Button>
                {hasSearched && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleReset}
                    aria-label="Reset search"
                    className="border-slate-300"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Results Area (Empty by Default!) */}
        {!hasSearched ? (
          <Card className="border-dashed border-slate-300 bg-white">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C]">
                <Droplet className="h-6 w-6" />
              </div>
              <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                Start a search to see available donors
              </h2>
              <p className="mt-1 max-w-md text-sm text-slate-600">
                Choose a blood group, district, or upazila above and click{" "}
                <span className="font-semibold text-[#0F172A]">Search</span>.
              </p>
            </CardContent>
          </Card>
        ) : loading ? (
          <CardGridSkeleton />
        ) : donors.length === 0 ? (
          <Card className="border-dashed border-slate-300 bg-white">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                No matching donors found
              </h2>
              <p className="mt-1 max-w-md text-sm text-slate-600">
                Try broadening your filter (for example, search by district only
                or a different upazila).
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-semibold text-[#0F172A]">
                Found {donors.length}{" "}
                {donors.length === 1 ? "matching donor" : "matching donors"}
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={handleDownloadPDF}
                className="w-fit border-slate-300 text-[#0F172A] hover:bg-slate-50"
              >
                <Download className="mr-2 h-4 w-4 text-[#B91C1C]" />
                Download PDF
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {donors.map((donor) => (
                <Card
                  key={donor.id}
                  className="flex h-full flex-col border-slate-200 bg-white shadow-sm"
                >
                  <CardContent className="flex flex-1 flex-col p-5">
                    <div className="flex items-start gap-3.5">
                      <Avatar className="h-12 w-12 border border-slate-200">
                        <AvatarImage src={donor.avatar || undefined} alt={donor.name} />
                        <AvatarFallback className="bg-[#FEF2F2] font-heading text-sm font-bold text-[#B91C1C]">
                          {getInitials(donor.name)}
                        </AvatarFallback>
                      </Avatar>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="truncate font-heading text-base font-bold text-[#0F172A]">
                            {donor.name}
                          </h3>
                          <Badge className="shrink-0 border border-[#FECACA] bg-[#FEF2F2] font-heading font-extrabold text-[#B91C1C] hover:bg-[#FEF2F2]">
                            {donor.bloodGroup}
                          </Badge>
                        </div>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B91C1C]" />
                          <span className="truncate">
                            {donor.upazila}, {donor.district}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-xs",
                          donor.isAvailable
                            ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
                            : "border-slate-200 bg-slate-100 text-slate-600"
                        )}
                      >
                        {donor.isAvailable ? "Available" : "Unavailable"}
                      </Badge>

                      <Badge
                        variant="outline"
                        className={cn(
                          "inline-flex items-center gap-1 text-xs",
                          donor.isEligible
                            ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#1E40AF]"
                            : "border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]"
                        )}
                      >
                        {donor.isEligible ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" />
                            Eligible Now
                          </>
                        ) : (
                          <>
                            <Clock className="h-3 w-3" />
                            Eligible in {donor.daysUntilEligible}d
                          </>
                        )}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </section>
    </PublicShell>
  );
}