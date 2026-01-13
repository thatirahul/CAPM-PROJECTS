namespace rahul.db ;

using { cuid } from '@sap/cds/common';

entity Company {
    key ID          : UUID;
      name        : String(100);
      address     : String(255);
      city        : String(80);
      country     : String(80);
      foundedYear : Integer;
}


 entity Employee {
    key ID : UUID;
    firstname: String(50);
    lastname : String(50);
    gender: String(50); 
    phone: String(10);
 }
     
     