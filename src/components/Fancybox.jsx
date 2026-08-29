import React, { useEffect } from "react";
import { Fancybox } from "@fancyapps/ui";

export default function FancyboxWrapper({ children }) {
  useEffect(() => {
    Fancybox.bind("[data-fancybox]", {});

    return () => {
      Fancybox.destroy();
    };
  }, []);

  return <div>{children}</div>;
}
