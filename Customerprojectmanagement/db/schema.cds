namespace my.company;

using { managed } from '@sap/cds/common';

entity Customers {
  key ID          : UUID;
  name            : String;
  email           : String;
  phone           : String;
  address         : String;
  contacts        : Composition of many Contacts
                     on contacts.customer = $self;
}

entity Contacts {
  key ID          : UUID;
  name            : String;
  role            : String;
  email           : String;
  phone           : String;
  customer        : Association to Customers;
}

entity Projects {
  key ID          : String;
  title           : String;
  description     : String;
  startDate       : Date;
  endDate         : Date;
  status          : String;
  customer        : Association to Customers;
  tasks           : Composition of many Tasks
                     on tasks.project = $self;
}

entity Tasks {
  key ID          : UUID;
  title           : String;
  status          : String;
  priority        : String;
  dueDate         : Date;
  project         : Association to Projects;
}

entity Invoices {
  key ID          : UUID;
  amount          : Decimal(10,2);
  status          : String;
  issueDate       : Date;
  project         : Association to Projects;
  items           : Composition of many InvoiceItems
                     on items.invoice = $self;
}

entity InvoiceItems {
  key ID          : UUID;
  description     : String;
  quantity        : Integer;
  price           : Decimal(10,2);
  invoice         : Association to Invoices;
}

type ProjectStatus : String enum {
  Planned     @title: 'Planned';
  InProgress  @title: 'In Progress';
  OnHold      @title: 'On Hold';
  Completed   @title: 'Completed';
  Overdue     @title: 'Overdue';
}