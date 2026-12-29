import React, { FC } from "react";

import IntlTime from "./IntlTime";
import type { DigitalOptions } from "./clockStyles";

const Digital: FC<DigitalOptions & { time: Date }> = (props) => (
  <div className="Time Digital">
    <h1>
      <IntlTime {...props} />
    </h1>
  </div>
);

export default Digital;
