import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link, Navigate } from "react-router";

import { AuthField, AuthFormError, AuthSubmitButton } from "@/components/auth/AuthFormFields";
import { LogoPage } from "@/components/site/LogoPage";
import { Button } from "@/components/ui/button";
import { USER_HOME } from "@/constants/routes/authRoutes";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePageInfo } from "@/hooks/site/usePageInfo";
import { createOrganisation } from "@/services/organisation/organisationService";
import { getUserDisplayName } from "@/utils/auth/authUserDisplay";

// The form to register an agency. Whoever fills it in becomes its admin
export function CreateOrganisationPage() {
  const { user, profile, refreshProfile } = useAuth();
  const [organisationName, setOrganisationName] = useState("");
  const [memberName, setMemberName] = useState(() => getUserDisplayName(user));
  usePageInfo("Create organisation");

  // Create the organisation, then load the profile again. PortalRoute opens the team portal once there is access.
  // After an error the profile loads too: another tab may have created it, or someone added this email
  const createMutation = useMutation({
    mutationFn: () => createOrganisation({ organisation_name: organisationName.trim(), member_name: memberName.trim() }),
    onSuccess: () => refreshProfile({ throwOnError: true }),
    onError: () => void refreshProfile(),
  });
  const isSaving = createMutation.isPending;

  const onSubmit = (event) => {
    event.preventDefault();
    createMutation.mutate();
  };

  if (profile.is_organisation_paused) return <Navigate to={USER_HOME} replace />;

  return (
    <LogoPage>
      <div className="card-surface space-y-6 p-5 sm:p-7">
        <div className="space-y-1.5 text-center">
          <h1 className="page-title">Create your organisation</h1>
          <p className="text-pretty text-muted-foreground">You become its admin. Then you add your team and clients.</p>
        </div>
        <form onSubmit={onSubmit} className="space-y-5">
          <AuthField
            id="organisation-name"
            label="Organisation name"
            autoComplete="organization"
            value={organisationName}
            onChange={setOrganisationName}
            disabled={isSaving}
          />
          <AuthField
            id="member-name"
            label="Your name"
            autoComplete="name"
            value={memberName}
            onChange={setMemberName}
            disabled={isSaving}
          />
          <AuthFormError message={createMutation.error?.message} />
          <AuthSubmitButton isSaving={isSaving} savingLabel="Creating…">
            Create organisation
          </AuthSubmitButton>
        </form>
      </div>
      <p className="text-center text-muted-foreground">
        Does your agency have one already?{" "}
        <Button asChild variant="link" size="inline">
          <Link to={USER_HOME}>Wait for access</Link>
        </Button>
      </p>
    </LogoPage>
  );
}
