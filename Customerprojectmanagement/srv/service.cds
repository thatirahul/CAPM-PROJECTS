using my.company as db from '../db/schema';

service ProjectService {

  entity Customers as projection on db. Customers;
  entity Contacts as projection on db.Contacts;
  entity Projects as projection on db.Projects;
  entity Tasks as projection on  db.Tasks;
  entity Invoices as projection on db.Invoices;
  entity InvoiceItems as projection on db.InvoiceItems;
 
        //  Actions
      function getCustomerProjectCount(customer_ID : UUID)
        returns Integer;  
     action createProject( title : String,description : String,startDate: Date, endDate : Date,customer_ID : UUID ) 
      returns Projects;
     action markProjectCompleted(projectID : UUID ) 
       returns String;
     action updateProjectStatus(projectID : UUID,status : String) 
       returns String;


  /* =========================
     TASK ACTIONS
  ========================= */

  action assignTask(
    title      : String,
    project_ID : UUID,
    priority   : String,
    dueDate    : Date
  ) returns Tasks;

  action markTaskDone(taskID : UUID) 
   returns String;


  /* =========================
     INVOICE ACTIONS
  ========================= */

  action generateInvoice(project_ID : UUID)
   returns Invoices;

  action markInvoicePaid(invoiceID : UUID) 
  returns String;

}