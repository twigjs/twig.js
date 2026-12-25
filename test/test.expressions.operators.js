const Twig = require('..').factory();

const {twig} = Twig;

describe('Twig.js Expression Operators ->', function () {
    describe('Precedence ->', function () {
        it('should correctly order \'in\'', function () {
            const testTemplate = twig({data: '{% if true or "anything" in ["a","b","c"] %}OK!{% endif %}'});
            const output = testTemplate.render({});

            output.should.equal('OK!');
        });
    });

    describe('// ->', function () {
        it('should handle positive values', function () {
            const testTemplate = twig({data: '{{ 20 // 7 }}'});
            const output = testTemplate.render({});

            output.should.equal('2');
        });

        it('should handle negative values', function () {
            const testTemplate = twig({data: '{{ -20 // -7 }}'});
            const output = testTemplate.render({});

            output.should.equal('2');
        });

        it('should handle mixed sign values', function () {
            const testTemplate = twig({data: '{{ -20 // 7 }}'});
            const output = testTemplate.render({});

            output.should.equal('-3');
        });
    });

    describe('?: ->', function () {
        it('should support the extended ternary operator for true conditions', function () {
            const testTemplate = twig({data: '{{ a ? b }}'});
            const outputT = testTemplate.render({a: true, b: 'one'});
            const outputF = testTemplate.render({a: false, b: 'one'});

            outputT.should.equal('one');
            outputF.should.equal('');
        });

        it('should support the extended ternary operator for false conditions', function () {
            const testTemplate = twig({data: '{{ a ?: b }}'});
            const outputT = testTemplate.render({a: 'one', b: 'two'});
            const outputF = testTemplate.render({a: false, b: 'two'});

            outputT.should.equal('one');
            outputF.should.equal('two');
        });

        it('should support the extended ternary operator for false conditions (with whitespace in between operators)', function () {
            const testTemplate = twig({data: '{{ a ?   : b }}'});
            const outputT = testTemplate.render({a: 'one', b: 'two'});
            const outputF = testTemplate.render({a: false, b: 'two'});

            outputT.should.equal('one');
            outputF.should.equal('two');
        });

        it('should support the extended ternary operator for undefined arguments', function () {
            const testTemplate = twig({data: '{{ test1 ? test1 : test2 }}'});
            const outputA = testTemplate.render({test2: 'text 2'});
            const outputB = testTemplate.render({test1: false});
            const outputC = testTemplate.render({});
            const outputD = testTemplate.render({test1: 'text 1'});

            outputA.should.equal('text 2');
            outputB.should.equal('');
            outputC.should.equal('');
            outputD.should.equal('text 1');
        });

        it('should use the else branch when the condition is undefined', function () {
            twig({data: '{{ a ? 0 : 16 }}'}).render().should.equal('16');
        });

        it('should default the else branch to an empty string', function () {
            const testTemplate = twig({data: '{{ ["x", a ? 1, b ? 2]|json_encode }}'});

            testTemplate.render({a: 1, b: 1}).should.equal('["x",1,2]');
            testTemplate.render({a: 0, b: 1}).should.equal('["x","",2]');
            testTemplate.render().should.equal('["x","",""]');
        });

        it('should support a ternary in the then branch', function () {
            const testTemplate = twig({data: '{{ a ? b ? "x" : "y" : "z" }}'});

            testTemplate.render({a: 1, b: 1}).should.equal('x');
            testTemplate.render({a: 1, b: 0}).should.equal('y');
            testTemplate.render({a: 0, b: 1}).should.equal('z');
        });

        it('should throw on a second else branch', function () {
            (function () {
                twig({rethrow: true, data: '{{ a ? 1 : 2 : 3 }}'});
            }).should.throw(/Unexpected value before ':'/);
        });

        it('should render templates precompiled without a default else branch', function () {
            const {tokens} = twig({data: '{{ a ? "on" }}'});
            tokens[0].stack = tokens[0].stack.filter(({value}) => value !== '');
            const testTemplate = twig({data: tokens, precompiled: true});

            testTemplate.render({a: 1}).should.equal('on');
            testTemplate.render({a: 0}).should.equal('');
        });
    });

    describe('?? ->', function () {
        it('should support the null-coalescing operator for true conditions', function () {
            const testTemplate = twig({data: '{{ a ?? b }}'});
            const outputT = testTemplate.render({a: 'one', b: 'two'});
            const outputF = testTemplate.render({a: false, b: 'two'});

            outputT.should.equal('one');
            outputF.should.equal('false');
        });

        it('should support the null-coalescing operator for false conditions', function () {
            const testTemplate = twig({data: '{{ a ?? b }}'});
            const outputT = testTemplate.render({a: undefined, b: 'two'});
            const outputF = testTemplate.render({a: null, b: 'two'});

            outputT.should.equal('two');
            outputF.should.equal('two');
        });

        it('should support the null-coalescing operator for true conditions on objects or arrays', function () {
            const testTemplate = twig({data: '{% set b = a ?? "nope" %}{{ b | join("") }}'});
            const outputArr = testTemplate.render({a: [1, 2]});
            const outputObj = testTemplate.render({a: {b: 3, c: 4}});
            const outputNull = testTemplate.render();

            outputArr.should.equal('12');
            outputObj.should.equal('34');
            outputNull.should.equal('nope');
        });
    });

    describe('b-and ->', function () {
        it('should return correct value if needed bit is set or 0 if not', function () {
            const testTemplate = twig({data: '{{ a b-and b }}'});
            const output0 = testTemplate.render({a: 25, b: 1});
            const output1 = testTemplate.render({a: 25, b: 2});
            const output2 = testTemplate.render({a: 25, b: 4});
            const output3 = testTemplate.render({a: 25, b: 8});
            const output4 = testTemplate.render({a: 25, b: 16});

            output0.should.equal('1');
            output1.should.equal('0');
            output2.should.equal('0');
            output3.should.equal('8');
            output4.should.equal('16');
        });
    });

    describe('b-or ->', function () {
        it('should return initial value if needed bit is set or sum of bits if not', function () {
            const testTemplate = twig({data: '{{ a b-or b }}'});
            const output0 = testTemplate.render({a: 25, b: 1});
            const output1 = testTemplate.render({a: 25, b: 2});
            const output2 = testTemplate.render({a: 25, b: 4});
            const output3 = testTemplate.render({a: 25, b: 8});
            const output4 = testTemplate.render({a: 25, b: 16});

            output0.should.equal('25');
            output1.should.equal('27');
            output2.should.equal('29');
            output3.should.equal('25');
            output4.should.equal('25');
        });
    });

    describe('b-xor ->', function () {
        it('should subtract bit if it\'s already set or add it if it\'s not', function () {
            const testTemplate = twig({data: '{{ a b-xor b }}'});
            const output0 = testTemplate.render({a: 25, b: 1});
            const output1 = testTemplate.render({a: 25, b: 2});
            const output2 = testTemplate.render({a: 25, b: 4});
            const output3 = testTemplate.render({a: 25, b: 8});
            const output4 = testTemplate.render({a: 25, b: 16});

            output0.should.equal('24');
            output1.should.equal('27');
            output2.should.equal('29');
            output3.should.equal('17');
            output4.should.equal('9');
        });
    });
});
