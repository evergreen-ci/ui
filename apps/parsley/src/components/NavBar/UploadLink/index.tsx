import { useCallback, useState } from "react";
import { ConfirmationModal } from "@leafygreen-ui/confirmation-modal";
import { Link } from "@via-ds/components/typography";
import { useLocation, useNavigate } from "react-router-dom";
import { leaveBreadcrumb } from "@evg-ui/lib/utils/errorReporting";
import { SentryBreadcrumbTypes } from "@evg-ui/lib/utils/sentry/types";
import { useLogDropAnalytics } from "analytics";
import routes from "constants/routes";

interface UploadLinkProps {
  hasLogs: boolean | null;
  clearLogs: () => void;
}
const UploadLink: React.FC<UploadLinkProps> = ({ clearLogs, hasLogs }) => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { sendEvent } = useLogDropAnalytics();
  const handlePress = useCallback(() => {
    if (hasLogs) {
      sendEvent({ "has.logs": true, name: "Clicked file upload link" });
      setOpen(true);
    } else {
      leaveBreadcrumb(
        "upload-link",
        { from: pathname, hasLogs: false, to: "/upload" },
        SentryBreadcrumbTypes.Navigation,
      );
      sendEvent({ "has.logs": false, name: "Clicked file upload link" });
    }
  }, [hasLogs, pathname, sendEvent]);
  return (
    <>
      <Link
        data-testid="upload-link"
        href={hasLogs ? undefined : routes.upload}
        onPress={handlePress}
      >
        Upload
      </Link>
      <ConfirmationModal
        cancelButtonProps={{
          onClick: () => setOpen(false),
        }}
        confirmButtonProps={{
          children: "Confirm",
          onClick: () => {
            clearLogs();
            setOpen(false);
            navigate(routes.upload);
          },
        }}
        data-testid="confirmation-modal"
        open={open}
        title="Navigating away will clear your current logs."
        variant="danger"
      >
        Are you sure you want to navigate away?
      </ConfirmationModal>
    </>
  );
};

export default UploadLink;
