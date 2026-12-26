const fs = require('fs');
const os = require('os');
const path = require('path');
const Twig = require('..').factory();

describe('Twig.js Exports __express ->', function () {
    /* Otherwise express will return it as JSON, see: https://github.com/twigjs/twig.js/pull/348 for more information */
    it('should return a string (and not a String)', function (done) {
        Twig.__express('test/templates/test.twig', {
            settings: {
                'twig options': {
                    autoescape: 'html'
                }
            }
        }, (err, response) => {
            (err === null).should.be.true();

            const responseType = (typeof response);
            responseType.should.equal('string');
            done();
        });
    });

    it('should allow async rendering', function (done) {
        Twig.__express('test/templates/test-async.twig', {
            settings: {
                'twig options': {
                    allowAsync: true
                }
            },
            hello_world() {
                return Promise.resolve('hello world');
            }
        }, (err, response) => {
            if (err) {
                return done(err);
            }

            try {
                const responseType = (typeof response);
                responseType.should.equal('string');
                response.should.equal('hello world\n');
                done();
            } catch (error) {
                done(error);
            }
        });
    });
});

describe('renderFile', function () {
    let tempDir;

    before(function () {
        tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'twig-renderfile-'));
        fs.writeFileSync(path.join(tempDir, 'a.twig'), '{% set someVar = "ABC" %}{{ someVar }}');
        fs.writeFileSync(path.join(tempDir, 'b.twig'), '{% if someVar is defined %}leaked{% endif %}');
    });

    after(function () {
        fs.rmSync(tempDir, {recursive: true, force: true});
    });

    it('should allow error handling on missing paths', function () {
        Twig.renderFile('this/path/does/not/exist.twig', undefined, function (err, html) {
            console.log(err, html);
        });
    });

    it('should not mutate options/placeholders across renders', function (done) {
        const placeholders = {existing: 'value'};

        Twig.renderFile(path.join(tempDir, 'a.twig'), placeholders, function (err, htmlA) {
            if (err) {
                return done(err);
            }

            try {
                htmlA.should.equal('ABC');
                placeholders.should.eql({existing: 'value'});
                Object.prototype.hasOwnProperty.call(placeholders, 'someVar').should.be.false();
            } catch (error) {
                return done(error);
            }

            Twig.renderFile(path.join(tempDir, 'b.twig'), placeholders, function (errB, htmlB) {
                if (errB) {
                    return done(errB);
                }

                try {
                    htmlB.should.equal('');
                    placeholders.should.eql({existing: 'value'});
                    done();
                } catch (error) {
                    done(error);
                }
            });
        });
    });

    it('should not mutate options/placeholders in async mode', function (done) {
        const placeholders = {
            existing: 'value',
            settings: {
                'twig options': {
                    allowAsync: true
                }
            }
        };

        Twig.renderFile(path.join(tempDir, 'a.twig'), placeholders, function (err, htmlA) {
            if (err) {
                return done(err);
            }

            try {
                htmlA.should.equal('ABC');
                Object.prototype.hasOwnProperty.call(placeholders, 'someVar').should.be.false();
            } catch (error) {
                return done(error);
            }

            Twig.renderFile(path.join(tempDir, 'b.twig'), placeholders, function (errB, htmlB) {
                if (errB) {
                    return done(errB);
                }

                try {
                    htmlB.should.equal('');
                    Object.prototype.hasOwnProperty.call(placeholders, 'someVar').should.be.false();
                    done();
                } catch (error) {
                    done(error);
                }
            });
        });
    });
});
