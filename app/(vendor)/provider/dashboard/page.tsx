"use client";
import AdChart from "@/app/components/general/AdChart";
import Loader from "@/app/components/general/Loader";
import Header from "@/app/components/pages/vendor-dashboard/Header";
import QuickActions from "@/app/components/pages/vendor-dashboard/QuickActions";
import { useNotification } from "@/app/contexts/NotificationProvider";
import { getDashboardData } from "@/lib/api";
import { DashboardResponse } from "@/lib/types";
import { useEffect, useState } from "react";
import CustomerRecentActivities from "./components/RecentActivities";
import CustomerRatingAndFeedbacks from "./components/Ratings";
import { logger } from "@/lib/logger";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@/app/store";

export default function VendorDashboard() {
  const { notify } = useNotification();
  const user = useAppStore((state) => state.auth.user);
  const [filter, setFilter] = useState("this_week");

  const {
    data: dashboardData,
    isLoading,
    isFetching,
    isError,
    error
  } = useQuery<DashboardResponse>({
    queryKey: ["vendor-dashboard", filter],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("User not authenticated");
      return getDashboardData(token, filter);
    },
    staleTime: 60 * 1000
  });

  useEffect(() => {
    if (!isError) return;
    const errorMessage =
      error instanceof Error ? error.message : "Failed to fetch data";
    notify(errorMessage, "error", "Error");
  }, [error, isError, notify]);

  if (isLoading && !dashboardData) {
    return (
      <>
        <Header
          pageTitle={
            user ? `Hi, ${user.first_name} ${user.last_name}` : "Hi, Guest"
          }
        />
        <div className="h-screen flex items-center justify-center">
          <Loader />
        </div>
      </>
    );
  }
  logger.log(dashboardData?.data);

  return (
    <>
      <Header
        pageTitle={
          user ? `Hi, ${user.first_name} ${user.last_name}` : "Hi, Guest"
        }
      />
      <div className="flex flex-col gap-2 px-6 py-4">
        <div className="flex flex-col md:flex-row gap-4 mt-2">
          <div className="mt-2 w-full md:w-[60%]">
            <QuickActions />
          </div>
          {/* notifications */}
          <div className="flex flex-col mt-2 p-4 border border-[var(--foundation-neutral-6)] rounded-md w-full md:w-[40%] min-h-[50%]">
            <h2 className="mb-4 font-semibold text-[16px] text-[var(--heading-color)]">
              Recent Activities
            </h2>
            <div className="flex flex-1 justify-start items-start">
              {dashboardData?.data?.recent_activities && (
                <CustomerRecentActivities
                  recentActivities={dashboardData?.data?.recent_activities}
                />
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-col md:flex-row gap-4">
          {/* ad chart */}
          <div className="mt-4 w-full md:w-[60%] border border-[var(--foundation-neutral-6)] rounded-md">
            <AdChart
              data={dashboardData?.data?.views_over_time}
              selectedTimeRange={filter}
              onTimeRangeChange={setFilter}
              loading={isFetching}
            />
          </div>
          {/* ratings */}
          <div className="flex flex-col mt-2 p-4 border border-[var(--foundation-neutral-6)] rounded-md w-full md:w-[40%] min-h-[50%]">
            <h2 className="mb-4 font-semibold text-[16px] text-[var(--heading-color)]">
              Ratings & Feedbacks
            </h2>
            <div className="flex flex-1 justify-center items-center">
              <CustomerRatingAndFeedbacks
                ratings_feedbacks={dashboardData?.data?.ratings_feedbacks}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
