using rahul.db as db from '../db/schema';

service CatalogService {
    entity Employee as projection on db.Employee;
    entity Company  as projection on db.Company;
}
