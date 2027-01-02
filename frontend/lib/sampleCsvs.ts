import { SchemaMode } from "@/lib/types";

export interface SampleCsv {
  id: string;
  fileName: string;
  schemaMode: Exclude<SchemaMode, "custom">;
  modeLabel: string;
  detail: string;
  rowCount: number;
  recommendedDeduplicate?: boolean;
  csv: string;
}

export const SAMPLE_CSVS: SampleCsv[] = [
  {
    id: "shopify_orders",
    fileName: "shopify_orders_q4.csv",
    schemaMode: "ecommerce_orders",
    modeLabel: "E-commerce Orders",
    detail:
      "Currency symbols, mixed date strings, inconsistent Paid/PAID casing",
    rowCount: 14,
    csv: [
      "Order #,Customer Name,Email Address,Item,Total Paid,Payment Status,Order Date,Shipping Country",
      "ORD-8821,  Amina Okafor ,AMINA@NORTHSTAR.IO,Pro Annual Seat,$249.00,Paid,12/14/2026,Nigeria",
      "ORD-8822,Daniel Mensah,dmensah@kora.co ,Starter Pack,USD 49,PAID,2026-12-15,Ghana",
      'ORD-8823,Priya Nair,priya.nair@cloudly.dev,Enterprise Add-on,"$1,250.50",paid,Dec 16 2026,India',
      "ORD-8824,Lucas Morales,lucas@verve.studio,Pro Annual Seat,249,Paid,18-12-2026,Spain",
      "ORD-8825,Chidinma Eze,chidinma@paystack.dev,Team Bundle (5x),$495.00,PAID,2026/12/19,Nigeria",
      "ORD-8826,Hannah Lindqvist,HANNAH@NORDIC.AI,Pro Monthly Seat,$29.00,Refunded,Dec 20 2026,Sweden",
      "ORD-8827,Mateo Silva,mateo.silva@brazildata.br,Starter Pack,$49.00,pending,12/21/2026,Brazil",
      'ORD-8828,Sarah Jenkins,s.jenkins@brightops.com,Team Bundle (5x),"$495.00",Paid,2026-12-22,United States',
      "ORD-8829,Kenji Takahashi,kenji@kumo.jp,Pro Annual Seat,249.00,PAID,Dec 23 2026,Japan",
      'ORD-8830,Nadia Al-Mansoor,nadia@crescent.ae,Enterprise Add-on,"USD 1,250.50",Paid,12/24/2026,UAE',
      "ORD-8831,Tomislav Horvat,tom@adriatic.hr,Pro Monthly Seat,$29,Pending,2026-12-26,Croatia",
      "ORD-8832,Claire Dubois,claire.dubois@atelier.fr,Pro Annual Seat,$249.00,paid,Dec 27 2026,France",
      "ORD-8833,David Osei,david@accratech.gh,Starter Pack,$49.00,REFUNDED,12/28/2026,Ghana",
      "ORD-8834,Elena Petrova,elena@balticsoft.ee,Team Bundle (5x),495,Paid,2026-12-29,Estonia",
    ].join("\n"),
  },
  {
    id: "facebook_leads",
    fileName: "facebook_leads_raw.csv",
    schemaMode: "crm_leads",
    modeLabel: "CRM Leads",
    detail: "Combined phone + country codes, secondary emails inside notes",
    rowCount: 12,
    csv: [
      "full_name,work_email,phone_number,company_name,city,lead_stage,ad_channel,notes",
      "  Tunde Adeyemi ,TUNDE@LAGOSVENTURES.COM,+234-803-555-0191,Lagos Ventures,Lagos,Hot Lead,Facebook Ads,Requested pricing deck; alt: tunde.personal@gmail.com",
      "Rachel Green,rachel@beaconhq.io,(415) 555-0148,Beacon HQ,San Francisco,new,facebook_lead_form,Interested in 20 seats",
      "Arjun Mehta,arjun.mehta@finbridge.in,+91 98201 55120,FinBridge,Mumbai,QUALIFIED,Google Ads,Follow up Tuesday morning",
      "Sofia Rossi,sofia@milano-design.it,+39 02 5550 182,Milano Design,Milan,New,Instagram,Wants CSV migration demo",
      "Marcus Vance,mvance@ironclad.co,+1 212 555 0173,Ironclad Ops,New York,contacted,Facebook Ads,Currently using spreadsheets",
      "Zainab Bello,zainab.bello@savannah.ng,+234 809 555 0114,Savannah Retail,Abuja,Qualified,LinkedIn,Secondary contact: ops@savannah.ng",
      "Liam O'Connor,liam@dublincloud.ie,+353 87 555 0189,DublinCloud,Dublin,LOST,Google Ads,Chose internal script",
      "Mei Lin,mei.lin@pacifictrade.sg,+65 9123 4567,Pacific Trade,Singapore,hot lead,Facebook Ads,Needs multi-currency support",
      "Carlos Mendoza,CARLOS@ANDESLOGISTICS.CL,+56 9 5550 2231,Andes Logistics,Santiago,Contacted,Webinar,Ask about team billing",
      "Amara Nwosu,amara@vervepay.com,+234-701-555-0144,VervePay,Lagos,Qualified,Referral,Ready for pilot next week",
      "Jonas Weber,jonas@rheinwerk.de,+49 30 5550 198,Rheinwerk GmbH,Berlin,NEW,Google Ads,GDPR compliance question",
      "Fatima Zahra,fatima@atlasdigital.ma,+212 6 5550 132,Atlas Digital,Casablanca,Contacted,Facebook Ads,Prefers email outreach",
    ].join("\n"),
  },
  {
    id: "warehouse_skus",
    fileName: "warehouse_skus_2026.csv",
    schemaMode: "product_inventory",
    modeLabel: "Product Inventory",
    detail:
      "Trailing whitespace in SKUs, yes/no stock flags, duplicate entries",
    rowCount: 10,
    recommendedDeduplicate: true,
    csv: [
      "SKU Code ,Product Title,Category,Unit Price,Qty On Hand,In Stock?,Last Restocked",
      "  RC-1001  ,Ceramic Pour-Over Dripper,kitchenware,$34.50,142,yes,2026-11-04",
      "RC-1002,Matte Black Gooseneck Kettle,Kitchenware,$89.00,58,Y,11/10/2026",
      "RC-1003 ,Walnut Desk Tray,office,$42.00,0,no,Oct 28 2026",
      "RC-1002,Matte Black Gooseneck Kettle,Kitchenware,$89.00,58,Y,11/10/2026",
      "RC-1004,Linen Hardcover Notebook (A5),Office,$18.50,310,1,2026/11/18",
      "RC-1005 ,Double-Wall Glass Tumbler,KITCHENWARE,USD 24.00,84,true,11-22-2026",
      "RC-1006,Brass Mechanical Pencil,office,$28.00,19,YES,Nov 25 2026",
      "RC-1007,Recycled Wool Desk Mat,OFFICE,$54.00,0,0,2026-12-01",
      "RC-1004,Linen Hardcover Notebook (A5),Office,$18.50,310,1,2026/11/18",
      "RC-1008,Stoneware Espresso Cup Set,Kitchenware,$38.00,96,active,Dec 08 2026",
    ].join("\n"),
  },
];

export function createSampleCsvFile(sample: SampleCsv): File {
  return new File([sample.csv], sample.fileName, { type: "text/csv" });
}
