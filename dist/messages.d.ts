/**
 * LINE message templates — quick replies, Flex Messages, welcome
 */
import { TextMessage } from "@line/bot-sdk";
import { DiagnosisResult } from "./diagnosis";
type FlexMessageAny = {
    type: "flex";
    altText: string;
    contents: any;
};
export declare function buildWelcomeMessage(): TextMessage;
export declare function buildQuestionMessage(questionIndex: number): TextMessage;
export declare function buildResultMessage(result: DiagnosisResult): FlexMessageAny;
export declare function buildAlreadyDiagnosedMessage(): TextMessage;
export {};
