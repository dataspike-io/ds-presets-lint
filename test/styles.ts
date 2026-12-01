import styled from 'styled-components';

export const Box = styled.div`
    position: relative;
    display: flex;
    color: red;

    ${(props) => props.theme.breakpoint} {
        margin: 0;
    }
`;
