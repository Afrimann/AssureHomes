"use client";

import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Lock } from "lucide-react";
import { logger } from "@/lib/logger";
import { fetchProfileDetails, requestBusinessCardEmail } from "@/lib/api";
import LoadingSpinner from "./LoadingSpinner";
import { useNotification } from "@/app/contexts/NotificationProvider";

interface MyProfileProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export default function MyProfile({ open, onOpenChange }: MyProfileProps) {
    const [user, setUser] = useState<any>({});
    const [isLoading, setIsLoading] = useState(false);
    const [isRequestingBusinessCard, setIsRequestingBusinessCard] = useState(false);
    const { notify } = useNotification();

    // Local state for form fields initialized with user data
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        phone: "",
        address: "",
    });

    useEffect(() => {
        const loadProfile = async () => {
            if (open) {
                setIsLoading(true);
                try {
                    const token = localStorage.getItem("token");
                    if (token) {
                        const response = await fetchProfileDetails(token);
                        if (response.success) {
                            setUser(response.data);
                        }
                        logger.log(response.data)
                    }
                } catch (error) {
                    logger.error("Failed to load profile", error);
                } finally {
                    setIsLoading(false);
                }
            }
        };
        loadProfile();
    }, [open]);

    useEffect(() => {
        if (user) {
            setFormData({
                firstName: user.first_name || "",
                lastName: user.last_name || "",
                phone: user.phone_e164 || "",
                address: user.business?.address_line1 || "",
            });
        }
    }, [user]);



    const userInitials = user
        ? `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`.toUpperCase() || "U"
        : "U";

    const userRole = user?.role === 'service_provider' ? 'Service Provider' : (user?.role || "User")

    const handleBusinessCardRequest = async () => {
        setIsRequestingBusinessCard(true);
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                throw new Error("Please sign in again to request your business card.");
            }

            await requestBusinessCardEmail(token);
            notify("Kindly check your email and follow the prompt.", "success", "Business card requested");
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Failed to request your business card. Please try again.";
            logger.error("Failed to request business card email", error);
            notify(message, "error", "Request failed");
        } finally {
            setIsRequestingBusinessCard(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[700px] z-[1000] p-0 max-h-[90vh] overflow-y-auto bg-white min-h-[400px]">
                <DialogTitle className="sr-only">Personal Information</DialogTitle>
                {isLoading ? (
                    <div className="flex justify-center items-center h-full min-h-[400px]">
                        <LoadingSpinner size="lg" />
                    </div>
                ) : (
                    <>
                        {/* Header / Top Section */}
                        <div className="p-6 pb-4">
                            <div className="flex items-center gap-4 mb-2">
                                <div className="h-16 w-16 rounded-full border-2 border-white shadow-sm overflow-hidden">
                                    <Avatar className="h-full w-full">
                                        <AvatarImage src={user?.profile_image_url || undefined} alt={user?.first_name || "User"} className="object-cover" />
                                        <AvatarFallback className="bg-red-400 text-white text-xl font-semibold">
                                            {userInitials}
                                        </AvatarFallback>
                                    </Avatar>
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">{user?.first_name} {user?.last_name}</h2>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="bg-blue-100 text-blue-600 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                                            {userRole.replace('_', ' ')}
                                        </span>
                                        <span className="text-gray-400 text-xs">• Active</span>
                                    </div>
                                </div>
                            </div>

                            {/* Change Photo Banner
                    <div className="bg-blue-50 text-blue-600 rounded-lg py-2 px-4 flex justify-center items-center gap-2 cursor-pointer hover:bg-blue-100 transition-colors">
                        <PenSquare size={16} />
                        <span className="text-sm font-semibold">Change Photo</span>
                    </div> */}
                        </div>

                        <DialogHeader className="px-6 pb-2">
                            <DialogTitle className="text-lg font-bold text-gray-900">Personal Information</DialogTitle>
                            <p className="text-sm text-gray-500">Manage your account details and contact information.</p>
                        </DialogHeader>

                        <div className="px-6 py-4 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-700">First Name</label>
                                    <Input
                                        name="firstName"
                                        value={formData.firstName}
                                        readOnly
                                        className="bg-gray-50 border-gray-200 text-gray-500 cursor-not-allowed rounded-md focus-visible:ring-0"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-700">Last Name</label>
                                    <Input
                                        name="lastName"
                                        value={formData.lastName}
                                        readOnly
                                        className="bg-gray-50 border-gray-200 text-gray-500 cursor-not-allowed rounded-md focus-visible:ring-0"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-700">Email Address</label>
                                    <div className="relative">
                                        <Lock className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                                        <Input
                                            value={user?.email || ""}
                                            readOnly
                                            className="pl-9 bg-gray-50 border-gray-200 text-gray-500 cursor-not-allowed rounded-md focus-visible:ring-0"
                                        />
                                    </div>
                                    <p className="text-[10px] text-gray-400 pl-1">Contact IT to change your primary email.</p>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-700">Phone Number</label>
                                    <Input
                                        name="phone"
                                        value={formData.phone}
                                        readOnly
                                        className="bg-gray-50 border-gray-200 text-gray-500 cursor-not-allowed rounded-md focus-visible:ring-0"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-gray-700">Address</label>
                                <Input
                                    name="address"
                                    value={formData.address}
                                    readOnly
                                    className="bg-gray-50 border-gray-200 text-gray-500 cursor-not-allowed rounded-md focus-visible:ring-0"
                                />
                            </div>
                        </div>

                        {user?.role === "service_provider" && (
                            <section className="mx-6 mb-4 rounded-lg border border-blue-100 bg-blue-50 p-4">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <h3 className="font-semibold text-gray-900">Get your personal business card</h3>
                                        <p className="mt-1 text-sm text-gray-600">
                                            We&apos;ll email you your business card and QR code.
                                        </p>
                                    </div>
                                    <Button
                                        type="button"
                                        onClick={handleBusinessCardRequest}
                                        disabled={isRequestingBusinessCard}
                                        className="shrink-0 bg-[var(--primary-color)] text-white"
                                    >
                                        {isRequestingBusinessCard ? (
                                            <LoadingSpinner size="sm" />
                                        ) : (
                                            "Email me my card"
                                        )}
                                    </Button>
                                </div>
                            </section>
                        )}

                        <DialogFooter className="px-6 py-4 border-t bg-gray-50 flex flex-col items-end gap-2">
                            <p className="text-[11px] text-gray-400 italic w-full text-center mb-2">
                                Contact IT to update your profile details.
                            </p>
                            <div className="flex justify-end w-full">
                                <Button variant="ghost" onClick={() => onOpenChange(false)} className="text-gray-500 font-semibold hover:text-gray-700">
                                    Close
                                </Button>
                            </div>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}