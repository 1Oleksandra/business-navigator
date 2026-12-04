import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function useRouteDialog(panel, dialogRef) {
  const { search, key } = useLocation();

  useEffect(() => {
    if (new URLSearchParams(search).get("panel") !== panel) return;
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, [search, key, panel, dialogRef]);
}
