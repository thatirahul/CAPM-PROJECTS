namespace pes.db;

using { cuid } from '@sap/cds/common';

entity Pages {
    key ID   : UUID;
    Page     : String(10);
    Author   : String(10);
}
entity Books {
    key ID   : UUID;
    Page     : String(10);
    Story   : String(10);
}


