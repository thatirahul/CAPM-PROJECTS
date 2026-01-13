const cds = require('@sap/cds');

module.exports = cds.service.impl(function () {

    this.on('sayHello', (req) => {
        const name = req.data.name;
        return `Hello ${name}`;
    });

});

