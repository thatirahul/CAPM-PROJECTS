sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (
    Controller,
    JSONModel,
    MessageToast,
    Filter,
    FilterOperator
) {
    "use strict";

    return Controller.extend("customerprojectmanagement.project1.controller.View1", {
       onInit: function () {

            // KPI MODEL
            const oDashboardModel = new JSONModel({
                totalProjects: 4,
                activeProjects: 3,
                overdueProjects: 1,
                totalCustomers: 3
            });

            this.getView().setModel(oDashboardModel, "dashboard");
        },


        /* =====================================================
           SEARCH
        ===================================================== */

        onSearch: function (oEvent) {

            const sValue = oEvent.getParameter("newValue");
            const oTable = this.byId("projectTable");
            const oBinding = oTable.getBinding("items");

            const aFilters = [];

            if (sValue) {
                aFilters.push(
                    new Filter("title", FilterOperator.Contains, sValue)
                );
            }

            oBinding.filter(aFilters);
        },
        /* =====================================================
           STATUS FILTER
        ===================================================== */

        onStatusFilter: function (oEvent) {

            const sKey = oEvent.getSource().getSelectedKey();

            const oTable = this.byId("projectTable");
            const oBinding = oTable.getBinding("items");

            let aFilters = [];

            if (sKey !== "All") {
                aFilters.push(
                    new Filter("status", FilterOperator.EQ, sKey)
                );
            }

            oBinding.filter(aFilters);
        },
         /* =====================================================
           REFRESH
        ===================================================== */

        onRefresh: function () {

            this.getView().getModel().refresh();
            MessageToast.show("Dashboard refreshed");
        },
         /* =====================================================
           CREATE PROJECT
        ===================================================== */

     onCreateProject: async function () {

    this.byId("createProjectDialog").open();

    const oModel = this.getView().getModel();

    try {

        const oAction = oModel.bindContext(
            "/createProject(...)"
        );

        oAction.setParameter("title", "New CRM Project");
        oAction.setParameter("description", "Customer Portal Development");
        oAction.setParameter("startDate", "2026-05-14");
        oAction.setParameter("endDate", "2026-06-30");
        oAction.setParameter("customer_ID", "C1");

        await oAction.invoke();

        sap.m.MessageToast.show(
            "Project Created Successfully"
        );

        oModel.refresh();

    } catch (error) {

        console.error(error);

        sap.m.MessageToast.show(
            "Error Creating Project"
        );
    }
},
    onCloseProjectDialog: function () {

    this.byId("createProjectDialog").close();

},
onSaveProject: async function () {

    const oModel = this.getView().getModel();

    const sID = this.byId("projectIDInput").getValue();

    const sTitle = this.byId("projectTitleInput").getValue();

    const sDesc = this.byId("projectDescInput").getValue();

    const sCustomer =
        this.byId("customerIDInput").getValue();

    const sStartDate =
        this.byId("startDateInput")
            .getValue();

    const sEndDate =
        this.byId("endDateInput")
            .getValue();

    try {

        const oAction = oModel.bindContext(
            "/createProject(...)"
        );

        oAction.setParameter("ID", sID);

        oAction.setParameter("title", sTitle);

        oAction.setParameter(
            "description",
            sDesc
        );

        oAction.setParameter(
            "startDate",
            sStartDate
        );

        oAction.setParameter(
            "endDate",
            sEndDate
        );

        oAction.setParameter(
            "customer_ID",
            sCustomer
        );

        await oAction.invoke();

        sap.m.MessageToast.show(
            "Project Created Successfully"
        );

        this.byId("createProjectDialog").close();

        oModel.refresh();

    } catch (error) {

        console.error(error);

        sap.m.MessageToast.show(
            "Project Creation Failed"
        );
    }
},

        /* =====================================================
           VIEW PROJECT
        ===================================================== */

        onViewProject: function () {

            MessageToast.show("View Project");
        },
        /* =====================================================
           EDIT PROJECT
        ===================================================== */

        onEditProject: function () {

            MessageToast.show("Edit Project");
        },
          /* =====================================================
           COMPLETE PROJECT
        ===================================================== */

        onCompleteProject: function (oEvent) {

            const oContext = oEvent.getSource()
                .getBindingContext();

            const sProjectID = oContext.getProperty("ID");

            const oModel = this.getView().getModel();

            oModel.callFunction("/updateProjectStatus", {

                method: "POST",

                urlParameters: {
                    projectID: sProjectID,
                    status: "Completed"
                },

                success: function () {
                    MessageToast.show("Project completed successfully");
                      oModel.refresh();
                },

                error: function () {
                    MessageToast.show("Error updating project");
                }
            });
        }
    });
});