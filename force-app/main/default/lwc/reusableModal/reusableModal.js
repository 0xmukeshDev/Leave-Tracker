import { LightningElement,api } from 'lwc';

export default class ReusableModal extends LightningElement {

    @api showModal ;
    @api modelHeaderName;
}