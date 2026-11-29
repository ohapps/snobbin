"use client";

import { FormProvider, useForm } from "react-hook-form";
import { Snob, Profile, ProfileSchema } from "@/types/snob";
import ControlledTextField from "../Form/ControlledTextField";
import { zodResolver } from "@hookform/resolvers/zod";
import { saveProfile } from "@/server/actions/profile/save-profile";
import { useTransition, useState } from "react";
import { useSnackbar } from "notistack";
import { Box } from "@mui/material";
import { LoadingButton } from "@mui/lab";
import {
  CldUploadButton,
  CloudinaryUploadWidgetInfo,
  CloudinaryUploadWidgetResults,
} from "next-cloudinary";
import SectionCard from "@/components/Card/SectionCard";
import ProfileIdentity from "./ProfileIdentity";

const EditProfileForm = ({ snob }: { snob: Snob }) => {
  const [isPending, startTransition] = useTransition();
  const [pictureUrl, setPictureUrl] = useState(snob.pictureUrl ?? "");
  const { enqueueSnackbar } = useSnackbar();
  const methods = useForm<Profile>({
    defaultValues: {
      email: snob.email,
      firstName: snob.firstName ?? "",
      lastName: snob.lastName ?? "",
    },
    mode: "onChange",
    resolver: zodResolver(ProfileSchema),
  });

  const onSave = async (data: Profile) => {
    startTransition(async () => {
      const results = await saveProfile({
        ...data,
        pictureUrl,
      });
      if (results.success) {
        enqueueSnackbar("Profile updated successfully", {
          variant: "success",
        });
      } else {
        enqueueSnackbar("Failed to update profile", { variant: "error" });
      }
    });
  };

  const photoChanged = pictureUrl !== (snob.pictureUrl ?? "");

  return (
    <SectionCard title="Your details">
      <FormProvider {...methods}>
        <ProfileIdentity
          snob={snob}
          pictureUrl={pictureUrl}
          action={
            <CldUploadButton
              options={{ maxFiles: 1 }}
              onSuccess={(res: CloudinaryUploadWidgetResults) => {
                if (res.info) {
                  const info = res.info as CloudinaryUploadWidgetInfo;
                  setPictureUrl(info.secure_url);
                }
              }}
              signatureEndpoint={"/api/sign-image"}
              uploadPreset="snobbin"
              className="profile_photo_button"
            >
              Change photo
            </CldUploadButton>
          }
        />
        <form
          onSubmit={methods.handleSubmit(onSave)}
          noValidate
          autoComplete="off"
        >
          {/* Email comes from the login and can't be changed here, so it's
              shown in the identity row rather than as a disabled field. */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              columnGap: 2,
              mt: 1.5,
            }}
          >
            <ControlledTextField name="firstName" label="First name" />
            <ControlledTextField name="lastName" label="Last name" />
          </Box>
          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
            <LoadingButton
              type="submit"
              variant="contained"
              disableElevation
              loading={isPending}
              disabled={
                !methods.formState.isValid ||
                isPending ||
                (!methods.formState.isDirty && !photoChanged)
              }
              sx={{ height: 40, px: 3, borderRadius: 5, textTransform: "none" }}
            >
              Save
            </LoadingButton>
          </Box>
        </form>
      </FormProvider>
    </SectionCard>
  );
};

export default EditProfileForm;
