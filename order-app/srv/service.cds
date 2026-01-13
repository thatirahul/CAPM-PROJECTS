using pes.db as db from '../db/schema';

service CatalogService {
    entity Pages as projection on db.Pages;
    entity Books as projection on db.Books;
}
