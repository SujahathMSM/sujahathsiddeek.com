"use client";

import type { PlaygroundId } from "@/content/projects";
import { GridTwinCampaign } from "./GridTwinCampaign";
import { RefusalGate } from "./RefusalGate";
import { BillChecker } from "./BillChecker";
import { RegressionGate } from "./RegressionGate";
import { McpRoles } from "./McpRoles";
import { CgnatPath } from "./CgnatPath";
import { BusExplorer } from "./BusExplorer";
import { InvoiceChecker } from "./InvoiceChecker";
import { PriorityScorer } from "./PriorityScorer";
import { ShipGate } from "./ShipGate";
import { CdcReplay } from "./CdcReplay";
import { BlueGreen } from "./BlueGreen";
import { FloorMap } from "./FloorMap";

export function Playground({ id }: { id: PlaygroundId }) {
  switch (id) {
    case "gridtwin":
      return <GridTwinCampaign />;
    case "aerointel":
      return <RefusalGate />;
    case "bill":
      return <BillChecker />;
    case "evalx":
      return <RegressionGate />;
    case "mcp":
      return <McpRoles />;
    case "cgnat":
      return <CgnatPath />;
    case "rs485":
      return <BusExplorer />;
    case "freightops":
      return <InvoiceChecker />;
    case "vuln":
      return <PriorityScorer />;
    case "shipcheck":
      return <ShipGate />;
    case "hrflow":
      return <CdcReplay />;
    case "oci":
      return <BlueGreen />;
    case "floortrace":
      return <FloorMap />;
  }
}
