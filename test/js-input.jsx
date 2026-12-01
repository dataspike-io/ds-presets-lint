import React from 'react';

import { cn } from './cn';

const someArray = ['hello', 'this', 'is', 'some', 'array'];

class AnswersGiver {
    question = 'The answer to the ultimate question of life, the universe and everything is';

    getAnswer() {
        return `${this.question} 42`;
    }
}

const giver = new AnswersGiver();

definedAfterUsage();

function definedAfterUsage() {
    return cn('answer-giver');
}

export const element = (
    <React.Fragment>
        <div style={{ color: 'black' }}>{giver.getAnswer()}</div>
        {someArray.join(' ')}
    </React.Fragment>
);
