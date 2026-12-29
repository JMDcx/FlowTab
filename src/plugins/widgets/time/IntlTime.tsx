import React from "react";
import { db } from "../../../db/state";
import { useValue } from "../../../lib/db/react";
import ClockFace from "./ClockFace";
import { DigitalOptions } from "./clockStyles";

const IntlTime: React.FC<DigitalOptions & { time: Date }> = (props) => {
  const locale = useValue(db, "locale");
  return <ClockFace {...props} locale={locale} />;
};

export default IntlTime;
