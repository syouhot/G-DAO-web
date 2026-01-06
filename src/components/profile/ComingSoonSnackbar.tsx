import { Snackbar, Alert } from "@mui/material";
import { colors } from "../../theme/colors";

interface ComingSoonSnackbarProps {
  open: boolean;
  onClose: () => void;
}

export const ComingSoonSnackbar = ({
  open,
  onClose
}: ComingSoonSnackbarProps) => {
  return (
    <Snackbar
      open={open}
      autoHideDuration={2000}
      onClose={onClose}
      anchorOrigin={{ vertical: "top", horizontal: "center" }}
      sx={{
        top: "20% !important"
      }}
    >
      <Alert
        onClose={onClose}
        severity="info"
        sx={{
          width: "100%",
          bgcolor: colors.white,
          color: colors.textDark,
          "& .MuiAlert-icon": {
            color: "#7299C8"
          }
        }}
      >
        即将上线
      </Alert>
    </Snackbar>
  );
};
