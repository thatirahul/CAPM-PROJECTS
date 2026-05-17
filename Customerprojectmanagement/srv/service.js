const cds = require('@sap/cds');

module.exports = cds.service.impl(async function () {

    const { Customers,Contacts,Projects,Tasks,Invoices, InvoiceItems } = this.entities;
    const { SELECT, INSERT, UPDATE } = cds.ql;

    /* =====================================================
       1. VALIDATE CUSTOMER BEFORE CREATE
    ===================================================== */
    this.before('CREATE', Customers, (req) => {

        if (!req.data.name) {
            req.error(400, "Customer name is required");
        }

        if (!req.data.email?.includes('@')) {
            req.error(400, "Invalid customer email");
        }

        req.notify("Customer data validated");
    });


    /* =====================================================
       2. VALIDATE PROJECT DATES
    ===================================================== */
    this.before('CREATE', Projects, (req) => {

        const start = new Date(req.data.startDate);
        const end = new Date(req.data.endDate);

        if (end < start) {
            req.error(400, "End date cannot be before start date");
        }

    });


    /* =====================================================
       3. VALIDATE TASK PRIORITY
    ===================================================== */
    this.before('CREATE', Tasks, (req) => {

        const allowed = ['Low', 'Medium', 'High', 'Critical'];

        if (!allowed.includes(req.data.priority)) {
            req.error(400, "Invalid task priority");
        }

    });


    /* =====================================================
       4. AUTO SET OVERDUE PROJECT
    ===================================================== */
    this.before('CREATE', Projects, (req) => {

        const today = new Date();
        const endDate = new Date(req.data.endDate);

        if (endDate < today) {
            req.data.status = 'Overdue';
        }

    });


    /* =====================================================
       5. AFTER READ → ADD DAYS REMAINING
    ===================================================== */
    this.after('READ', Projects, (data) => {

        const calculateDays = (project) => {

            if (!project.endDate) return;

            const today = new Date();
            const end = new Date(project.endDate);

            const diff =
                Math.ceil((end - today) / (1000 * 60 * 60 * 24));

            project.daysRemaining = diff;
        };

        if (Array.isArray(data)) {
            data.forEach(calculateDays);
        } else {
            calculateDays(data);
        }

    });


    /* =====================================================
       6. ACTION → CREATE PROJECT
    ===================================================== */
    this.on('createProject', async (req) => {

        const { title,description,startDate,endDate,customer_ID } = req.data;

        if (!title || !customer_ID) {
            req.error(400, "Title and Customer required");
        }

        const result = await INSERT.into(Projects).entries({
            title,
            description,
            startDate,
            endDate,
            customer_ID,
            status: 'Planned'
        });

        return result;
    });


    /* =====================================================
       7. ACTION → UPDATE PROJECT STATUS
    ===================================================== */
    this.on('updateProjectStatus', async (req) => {

        const { projectID, status } = req.data;

        if (!projectID || !status) {
            req.error(400, "Project ID and status required");
        }

        await UPDATE(Projects)
            .set({ status: status })
            .where({ ID: projectID });

        return "Project status updated successfully";
    });


    /* =====================================================
       8. ACTION → MARK TASK DONE
    ===================================================== */
    this.on('markTaskDone', async (req) => {

        const { taskID } = req.data;

        if (!taskID) {
            req.error(400, "Task ID required");
        }

        await UPDATE(Tasks)
            .set({ status: 'Done' })
            .where({ ID: taskID });

        return "Task marked as done";
    });


    /* =====================================================
       9. ACTION → GENERATE INVOICE
    ===================================================== */
    this.on('generateInvoice', async (req) => {

        const { project_ID } = req.data;

        if (!project_ID) {
            req.error(400, "Project ID required");
        }

        const invoice = await INSERT.into(Invoices).entries({
            project_ID,
            amount: 0,
            status: 'Draft',
            issueDate: new Date()
        });

        return invoice;
    });


    /* =====================================================
       10. FUNCTION → GET TOTAL PROJECTS
    ===================================================== */
    this.on('getTotalProjects', async () => {

        const result = await SELECT.one
            .from(Projects)
            .columns('count(*) as count');

        return result.count;
    });


    /* =====================================================
       11. FUNCTION → GET CUSTOMER PROJECT COUNT
    ===================================================== */
this.on('getCustomerProjectCount', async (req) => {

    const { customer_ID } = req.data;

    if (!customer_ID) {
        req.error(400, "Customer ID required");
    }

    const result = await SELECT.one
        .from(Projects)
        .where({ customer_ID })
        .columns('count(*) as count');

    return result.count;
});


    /* =====================================================
       12. AFTER UPDATE TASK → AUTO COMPLETE PROJECT
    ===================================================== */
   this.after('UPDATE', Tasks, async (data) => {

    const projectID = data.project_ID || data.project?.ID;

    if (!projectID) return;

    const tasks = await SELECT
        .from(Tasks)
        .where({ project_ID: projectID });

    const allDone = tasks.every(
        t => t.status === 'Done'
    );

    if (allDone) {

        await UPDATE(Projects)
            .set({ status: 'Completed' })
            .where({ ID: projectID });

    }

});
});